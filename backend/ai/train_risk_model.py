import os
import json
import joblib
import numpy as np
import pandas as pd
import mysql.connector

from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression


DB_HOST = os.getenv("DB_HOST", "localhost")
DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "    ")
DB_NAME = os.getenv("DB_NAME", "elearning_db")

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "risk_model.pkl")
META_PATH = os.path.join(MODEL_DIR, "risk_model_meta.json")


def get_connection():
    return mysql.connector.connect(
        host=DB_HOST,
        user=DB_USER,
        password=DB_PASSWORD,
        database=DB_NAME,
    )


def load_training_data():
    query = """
        SELECT
          sp.user_id,
          sp.prediction_date,
          sp.risk_score,
          sp.inactive_days,
          sp.login_count,
          sp.login_7d,
          sp.session_count,
          sp.session_7d,
          sp.total_learning_time,
          sp.learning_time_7d,
          sp.submission_count,
          sp.passed_count,
          sp.failed_count,
          sp.completion_rate
        FROM student_predictions sp
        ORDER BY sp.user_id, sp.prediction_date
    """

    conn = get_connection()
    df = pd.read_sql(query, conn)
    conn.close()

    if df.empty:
        raise ValueError("Khong co du lieu trong student_predictions de train model.")

    df["prediction_date"] = pd.to_datetime(df["prediction_date"])
    df = df.sort_values(["user_id", "prediction_date"]).reset_index(drop=True)

    return df


def build_label(df: pd.DataFrame) -> pd.DataFrame:
    future = df[["user_id", "prediction_date", "risk_score"]].copy()
    future["prediction_date"] = future["prediction_date"] - pd.Timedelta(days=7)
    future = future.rename(columns={"risk_score": "future_risk_score_7d"})

    merged = df.merge(
        future,
        on=["user_id", "prediction_date"],
        how="left"
    )

    merged["target_high_risk_7d"] = (
        merged["future_risk_score_7d"].fillna(0) >= 60
    ).astype(int)

    return merged


def train():
    df = load_training_data()
    df = build_label(df)

    feature_cols = [
        "risk_score",
        "inactive_days",
        "login_count",
        "login_7d",
        "session_count",
        "session_7d",
        "total_learning_time",
        "learning_time_7d",
        "submission_count",
        "passed_count",
        "failed_count",
        "completion_rate",
    ]

    train_df = df.dropna(subset=["future_risk_score_7d"]).copy()

    if len(train_df) < 10:
        raise ValueError(
            f"Du lieu train qua it ({len(train_df)} dong co label). Can them snapshot theo ngay."
        )

    X = train_df[feature_cols]
    y = train_df["target_high_risk_7d"]

    pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("model", LogisticRegression(max_iter=200, class_weight="balanced")),
        ]
    )

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.25, random_state=42, stratify=y
    )

    pipeline.fit(X_train, y_train)

    preds = pipeline.predict(X_test)
    probs = pipeline.predict_proba(X_test)[:, 1]

    print("===== TRAIN RESULT =====")
    print("Accuracy:", round(accuracy_score(y_test, preds), 4))
    print(classification_report(y_test, preds, digits=4))

    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)

    meta = {
        "feature_cols": feature_cols,
        "target": "target_high_risk_7d",
        "model_type": "LogisticRegression",
        "train_rows": int(len(train_df)),
        "positive_ratio": float(np.mean(y)),
        "threshold_note": "probability >= 0.5 => high risk in next 7 days",
    }

    with open(META_PATH, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(f"Saved model to: {MODEL_PATH}")
    print(f"Saved meta to: {META_PATH}")


if __name__ == "__main__":
    train()