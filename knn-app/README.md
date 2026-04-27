## KNN//PREDICT (React + FastAPI)

### Dataset
Put the Kaggle **Social Network Ads** CSV at:

- `knn-app/backend/data/Social_Network_Ads.csv`

It must have columns: `User ID, Gender, Age, EstimatedSalary, Purchased`.

### Backend

```bash
cd knn-app/backend
python -m pip install -r requirements.txt
python -m uvicorn main:app --port 8000
```

Endpoints:
- `GET /api/dataset`
- `GET /api/dataset/stats`
- `GET /api/metrics`
- `POST /api/retrain` body: `{ "k": 5, "metric": "euclidean" }`
- `POST /api/predict` body: `{ "gender": "Male", "age": 35, "salary": 70000, "k": 5, "metric": "euclidean" }`

### Frontend
Requires Node.js (npm).

```bash
cd knn-app/frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

