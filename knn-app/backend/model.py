from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, Literal, Tuple

import numpy as np
import pandas as pd
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler


MetricName = Literal["euclidean", "manhattan", "minkowski"]


def _encode_gender(series: pd.Series) -> pd.Series:
    # Kaggle dataset uses "Male"/"Female"; support "M"/"F" too.
    s = series.astype(str).str.strip().str.lower()
    mapped = s.map(
        {
            "male": 1,
            "m": 1,
            "female": 0,
            "f": 0,
        }
    )
    if mapped.isna().any():
        bad = sorted(set(series[mapped.isna()].astype(str).tolist()))
        raise ValueError(f"Unknown Gender values: {bad}")
    return mapped.astype(int)


def load_dataset(csv_path: str | Path) -> pd.DataFrame:
    # Kaggle variants sometimes come as TSV, or with BOM/extra spaces.
    df = pd.read_csv(csv_path, sep=None, engine="python")
    df.columns = [str(c).strip().lstrip("\ufeff") for c in df.columns]

    required_full = {"User ID", "Gender", "Age", "EstimatedSalary", "Purchased"}
    required_min = {"Age", "EstimatedSalary", "Purchased"}

    cols = set(df.columns)
    if required_full.issubset(cols):
        return df

    # Some copies omit User ID + Gender entirely. In that case, we synthesize them
    # so the rest of the app (3-feature pipeline + gender toggle) still works.
    if required_min.issubset(cols):
        df2 = df.copy()
        df2.insert(0, "User ID", np.arange(1, len(df2) + 1))
        df2.insert(1, "Gender", "Female")
        return df2

    missing = sorted(required_full - cols)
    raise ValueError(f"Missing columns: {missing}")


def build_xy(df: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray]:
    df2 = df.drop(columns=["User ID"]).copy()
    df2["Gender"] = _encode_gender(df2["Gender"])
    X = df2[["Gender", "Age", "EstimatedSalary"]].to_numpy(dtype=float)
    y = df2["Purchased"].to_numpy(dtype=int)
    return X, y


def metric_to_knn_args(metric: MetricName) -> Dict[str, Any]:
    if metric == "euclidean":
        return {"metric": "minkowski", "p": 2}
    if metric == "manhattan":
        return {"metric": "minkowski", "p": 1}
    return {"metric": "minkowski", "p": 2}


@dataclass
class TrainedModel:
    scaler: StandardScaler
    knn: KNeighborsClassifier
    X_test_scaled: np.ndarray
    y_test: np.ndarray


def train_knn(
    X: np.ndarray,
    y: np.ndarray,
    *,
    k: int = 5,
    metric: MetricName = "euclidean",
    random_state: int = 42,
) -> TrainedModel:
    if k < 1:
        raise ValueError("k must be >= 1")

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=random_state
    )

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    args = metric_to_knn_args(metric)
    knn = KNeighborsClassifier(n_neighbors=int(k), **args)
    knn.fit(X_train_scaled, y_train)

    return TrainedModel(
        scaler=scaler, knn=knn, X_test_scaled=X_test_scaled, y_test=y_test
    )


def evaluate(model: TrainedModel) -> Dict[str, Any]:
    y_pred = model.knn.predict(model.X_test_scaled)

    # Probabilities for ROC; handle edge cases gracefully.
    try:
        y_proba = model.knn.predict_proba(model.X_test_scaled)[:, 1]
    except Exception:
        y_proba = None

    cm = confusion_matrix(model.y_test, y_pred).tolist()
    report = classification_report(model.y_test, y_pred, output_dict=True)

    metrics: Dict[str, Any] = {
        "accuracy": float(accuracy_score(model.y_test, y_pred)),
        "f1": float(f1_score(model.y_test, y_pred, average="weighted")),
        "recall": float(recall_score(model.y_test, y_pred, average="weighted")),
        "precision": float(precision_score(model.y_test, y_pred, average="weighted")),
        "confusion_matrix": cm,
        "classification_report": report,
    }

    if y_proba is not None and len(np.unique(model.y_test)) == 2:
        fpr, tpr, _ = roc_curve(model.y_test, y_proba)
        auc = roc_auc_score(model.y_test, y_proba)
        metrics["roc"] = {
            "fpr": [float(x) for x in fpr.tolist()],
            "tpr": [float(x) for x in tpr.tolist()],
            "auc": float(auc),
        }
    else:
        metrics["roc"] = {"fpr": [], "tpr": [], "auc": None}

    return metrics


def predict_one(
    model: TrainedModel,
    *,
    gender: Literal["M", "F", "Male", "Female"] | int,
    age: float,
    salary: float,
) -> Dict[str, Any]:
    if isinstance(gender, int):
        g = int(gender)
        if g not in (0, 1):
            raise ValueError("gender int must be 0 or 1")
    else:
        g = int(_encode_gender(pd.Series([gender])).iloc[0])

    x = np.array([[g, float(age), float(salary)]], dtype=float)
    x_scaled = model.scaler.transform(x)
    pred = int(model.knn.predict(x_scaled)[0])

    proba_pos = None
    proba_neg = None
    confidence = None
    if hasattr(model.knn, "predict_proba"):
        try:
            probs = model.knn.predict_proba(x_scaled)[0]
            # Binary classifier: class 0 then class 1.
            proba_neg = float(probs[0]) if len(probs) > 0 else None
            proba_pos = float(probs[1]) if len(probs) > 1 else None
            if proba_neg is not None and proba_pos is not None:
                confidence = float(max(proba_neg, proba_pos))
        except Exception:
            proba_pos = None
            proba_neg = None
            confidence = None

    return {
        "prediction": pred,
        "probability": proba_pos,  # kept for compatibility (P(class=1))
        "probabilities": {"0": proba_neg, "1": proba_pos},
        "confidence": confidence,  # max class probability
    }

