from __future__ import annotations

from pathlib import Path
from typing import Any, Dict, Literal, Tuple

import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from model import MetricName, build_xy, evaluate, load_dataset, predict_one, train_knn


ROOT = Path(__file__).parent
CSV_PATH = ROOT / "data" / "Social_Network_Ads.csv"


def _ensure_dataset_loaded(df: pd.DataFrame) -> None:
    if len(df) == 0:
        raise ValueError(
            "Dataset is empty. Replace backend/data/Social_Network_Ads.csv with the Kaggle file."
        )


app = FastAPI(title="KNN Social Network Ads API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictBody(BaseModel):
    gender: Literal["M", "F", "Male", "Female", "male", "female"] | int
    age: float = Field(ge=0, le=120)
    salary: float = Field(ge=0)
    k: int = Field(ge=1, le=20)
    metric: MetricName = "euclidean"


class RetrainBody(BaseModel):
    k: int = Field(ge=1, le=20)
    metric: MetricName = "euclidean"


STATE: Dict[str, Any] = {
    "k": 5,
    "metric": "euclidean",
    "df": None,
    "Xy": None,  # (X, y)
    "cache": {},  # (k, metric) -> TrainedModel
    "model": None,
    "metrics": None,
}


def _load_and_train(*, k: int, metric: MetricName) -> None:
    df = STATE.get("df")
    xy = STATE.get("Xy")
    if df is None or xy is None:
        df = load_dataset(CSV_PATH)
        _ensure_dataset_loaded(df)
        xy = build_xy(df)
        STATE.update({"df": df, "Xy": xy})

    X, y = xy
    key: Tuple[int, str] = (int(k), str(metric))
    cache: Dict[Tuple[int, str], Any] = STATE["cache"]
    m = cache.get(key)
    if m is None:
        m = train_knn(X, y, k=k, metric=metric)
        cache[key] = m
    metrics = evaluate(m)
    STATE.update({"k": k, "metric": metric, "model": m, "metrics": metrics})


@app.on_event("startup")
def startup() -> None:
    try:
        # Load dataset once; cache models across requests.
        df = load_dataset(CSV_PATH)
        _ensure_dataset_loaded(df)
        STATE["df"] = df
        STATE["Xy"] = build_xy(df)
        _load_and_train(k=STATE["k"], metric=STATE["metric"])
    except Exception as e:
        # Keep server alive to show UI error card; endpoints will error until dataset exists.
        STATE.update({"model": None, "metrics": None, "startup_error": str(e)})


@app.get("/api/dataset")
def get_dataset() -> Dict[str, Any]:
    try:
        df = load_dataset(CSV_PATH)
        _ensure_dataset_loaded(df)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    first = df.head(10).to_dict(orient="records")
    info = {
        "shape": {"rows": int(df.shape[0]), "cols": int(df.shape[1])},
        "features": [
            {"name": "Gender", "type": "categorical"},
            {"name": "Age", "type": "numerical"},
            {"name": "EstimatedSalary", "type": "numerical"},
            {"name": "Purchased", "type": "target"},
        ],
        "preview": first,
    }
    return info


@app.get("/api/dataset/stats")
def get_stats() -> Dict[str, Any]:
    try:
        df = load_dataset(CSV_PATH)
        _ensure_dataset_loaded(df)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    df2 = df.copy()
    df2["GenderNorm"] = df2["Gender"].astype(str).str.strip().str.lower()
    purchase_counts = df2["Purchased"].value_counts().sort_index().to_dict()
    gender_split = df2["GenderNorm"].value_counts().to_dict()

    age_hist = (
        pd.cut(df2["Age"], bins=[0, 20, 30, 40, 50, 60, 120], right=False)
        .value_counts()
        .sort_index()
    )
    salary_hist = (
        pd.cut(
            df2["EstimatedSalary"],
            bins=[0, 30000, 60000, 90000, 120000, 150000, 250000],
            right=False,
        )
        .value_counts()
        .sort_index()
    )

    def _hist_to_list(h: pd.Series) -> list[dict]:
        out = []
        for interval, count in h.items():
            out.append({"bin": str(interval), "count": int(count)})
        return out

    return {
        "purchase_counts": {str(k): int(v) for k, v in purchase_counts.items()},
        "gender_split": {str(k): int(v) for k, v in gender_split.items()},
        "age_histogram": _hist_to_list(age_hist),
        "salary_histogram": _hist_to_list(salary_hist),
    }


@app.get("/api/metrics")
def get_metrics() -> Dict[str, Any]:
    if STATE.get("metrics") is None:
        raise HTTPException(
            status_code=500,
            detail=STATE.get("startup_error", "Model not trained yet."),
        )
    df = STATE.get("df")
    return {
        **STATE["metrics"],
        "k_used": STATE["k"],
        "metric_used": STATE["metric"],
        "dataset_rows": int(len(df)) if df is not None else None,
        "test_rows": int(sum(map(sum, STATE["metrics"]["confusion_matrix"]))),
    }


@app.post("/api/retrain")
def retrain(body: RetrainBody) -> Dict[str, Any]:
    try:
        _load_and_train(k=body.k, metric=body.metric)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    return {
        **STATE["metrics"],
        "k_used": STATE["k"],
        "metric_used": STATE["metric"],
    }


@app.post("/api/predict")
def predict(body: PredictBody) -> Dict[str, Any]:
    if STATE.get("model") is None:
        raise HTTPException(
            status_code=500,
            detail=STATE.get("startup_error", "Model not trained yet."),
        )

    try:
        _load_and_train(k=body.k, metric=body.metric)
        m = STATE["cache"][(int(body.k), str(body.metric))]
        pred = predict_one(m, gender=body.gender, age=body.age, salary=body.salary)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    return {
        **pred,
        "k_used": int(body.k),
    }

