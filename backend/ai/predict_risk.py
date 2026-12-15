import os
import json
import sys
import joblib
import pandas as pd

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "risk_model.pkl")
META_PATH = os.path.join(MODEL_DIR, "risk_model_meta.json")


def predict_one(payload: dict):
    model = joblib.load(MODEL_PATH)

    with open(META_PATH, "r", encoding="utf-8") as f:
      meta = json.load(f)

    feature_cols = meta["feature_cols"]
    row = {col: payload.get(col, 0) for col in feature_cols}
    X = pd.DataFrame([row])

    probability = float(model.predict_proba(X)[0][1])
    prediction = int(probability >= 0.5)

    result = {
        "prediction_high_risk_7d": prediction,
        "probability_high_risk_7d": round(probability, 4),
    }

    print(json.dumps(result, ensure_ascii=False))


if __name__ == "__main__":
    raw = sys.stdin.read().strip()
    payload = json.loads(raw) if raw else {}
    predict_one(payload)