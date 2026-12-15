import os
import json
import joblib
import numpy as np
import pandas as pd
import psycopg2

from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression


DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", "5432"))
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_NAME = os.getenv("DB_NAME", "elearning_db")

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "risk_model.pkl")
META_PATH = os.path.join(MODEL_DIR, "risk_model_meta.json")

FEATURE_COLS = [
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


def get_connection():
    return psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        dbname=DB_NAME,
    )


def load_training_data() -> pd.DataFrame:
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

    with get_connection() as conn:
        df = pd.read_sql(query, conn)

    if df.empty:
        raise ValueError("student_predictions đang rỗng. Hãy chạy schema_seed_postgres.sql trước.")

    df["prediction_date"] = pd.to_datetime(df["prediction_date"])
    return df.sort_values(["user_id", "prediction_date"]).reset_index(drop=True)


def build_label(df: pd.DataFrame) -> pd.DataFrame:
    """
    Label mục tiêu:
    Dựa vào record hôm nay, dự đoán sau 7 ngày học viên có high risk không.
    target_high_risk_7d = 1 nếu risk_score sau 7 ngày >= 60.
    """

    future = df[["user_id", "prediction_date", "risk_score"]].copy()

    # Dịch future risk về ngày hiện tại.
    # Ví dụ record ngày 2026-05-01 sẽ nhận label từ risk_score ngày 2026-05-08.
    future["prediction_date"] = future["prediction_date"] - pd.Timedelta(days=7)
    future = future.rename(columns={"risk_score": "future_risk_score_7d"})

    merged = df.merge(future, on=["user_id", "prediction_date"], how="left")
    merged["target_high_risk_7d"] = (
        merged["future_risk_score_7d"].fillna(0) >= 60
    ).astype(int)

    return merged


def train():
    df = build_label(load_training_data())
    train_df = df.dropna(subset=["future_risk_score_7d"]).copy()

    if len(train_df) < 10:
        raise ValueError(f"Dữ liệu train quá ít: {len(train_df)} dòng có label.")

    X = train_df[FEATURE_COLS]
    y = train_df["target_high_risk_7d"]

    class_counts = y.value_counts().to_dict()
    stratify = y if len(class_counts) > 1 and min(class_counts.values()) >= 2 else None

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.25,
        random_state=42,
        stratify=stratify,
    )

    pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="median")),
            ("model", LogisticRegression(max_iter=500, class_weight="balanced")),
        ]
    )

    pipeline.fit(X_train, y_train)

    preds = pipeline.predict(X_test)
    probs = pipeline.predict_proba(X_test)[:, 1]

    print("===== TRAIN RESULT =====")
    print("Rows:", len(train_df))
    print("Class counts:", class_counts)
    print("Accuracy:", round(accuracy_score(y_test, preds), 4))
    print(classification_report(y_test, preds, digits=4))
    print("Probability sample:", np.round(probs[:10], 4).tolist())

    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)

    meta = {
        "feature_cols": FEATURE_COLS,
        "target": "target_high_risk_7d",
        "model_type": "LogisticRegression",
        "train_rows": int(len(train_df)),
        "positive_ratio": float(np.mean(y)),
        "class_counts": {str(k): int(v) for k, v in class_counts.items()},
        "threshold_note": "probability >= 0.5 => high risk in next 7 days",
    }

    with open(META_PATH, "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)

    print(f"Saved model to: {MODEL_PATH}")
    print(f"Saved meta to: {META_PATH}")


if __name__ == "__main__":
    train()