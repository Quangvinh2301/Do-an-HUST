import os
import csv
import json
import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.neural_network import MLPClassifier
from sklearn.svm import SVC
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score, f1_score

FEATURE_NAMES = [
    "ear", "abs_yaw", "pitch", "eye_blink", "eye_squint",
    "eye_look_away", "jaw_open", "brow_down", "brow_inner_up",
    "mouth_smile", "mouth_frown", "mouth_press", "nose_sneer", "cheek_squint"
]
CLASSES = ["ENGAGED", "HAPPY", "BORED", "DROWSY", "CONFUSED", "ANGRY"]

def generate_facs_dataset(samples_per_class=600, seed=42):
    rng = np.random.default_rng(seed)
    X, y = [], []
    # Hồ sơ sinh trắc học FACS & MediaPipe 52 Face Blendshapes
    profiles = {
        "ENGAGED":  ([0.30, 4.0,  0.0,  0.10, 0.12, 0.08, 0.04, 0.08, 0.08, 0.12, 0.06, 0.10, 0.04, 0.08],
                     [0.03, 3.0,  4.0,  0.06, 0.06, 0.05, 0.03, 0.05, 0.05, 0.07, 0.04, 0.06, 0.03, 0.05]),
        "HAPPY":    ([0.29, 5.0,  1.0,  0.12, 0.36, 0.08, 0.12, 0.05, 0.06, 0.72, 0.03, 0.08, 0.04, 0.55],
                     [0.03, 3.5,  3.5,  0.06, 0.11, 0.05, 0.07, 0.03, 0.04, 0.14, 0.02, 0.05, 0.03, 0.14]),
        "BORED":    ([0.24, 22.0, -5.0, 0.26, 0.10, 0.58, 0.14, 0.15, 0.08, 0.04, 0.38, 0.18, 0.06, 0.05],
                     [0.04, 8.0,  6.0,  0.10, 0.06, 0.18, 0.10, 0.08, 0.05, 0.03, 0.12, 0.09, 0.04, 0.04]),
        "DROWSY":   ([0.14, 7.0, -15.0, 0.72, 0.25, 0.15, 0.46, 0.12, 0.10, 0.04, 0.18, 0.08, 0.04, 0.06],
                     [0.04, 5.0,  6.0,  0.15, 0.10, 0.08, 0.25, 0.07, 0.06, 0.03, 0.08, 0.05, 0.03, 0.04]),
        "CONFUSED": ([0.26, 6.0,  2.0,  0.14, 0.42, 0.18, 0.06, 0.48, 0.56, 0.05, 0.20, 0.36, 0.08, 0.12],
                     [0.03, 4.0,  4.0,  0.07, 0.12, 0.08, 0.04, 0.13, 0.14, 0.04, 0.09, 0.12, 0.05, 0.06]),
        "ANGRY":    ([0.25, 5.0,  3.0,  0.12, 0.54, 0.10, 0.08, 0.74, 0.10, 0.02, 0.46, 0.62, 0.48, 0.18],
                     [0.03, 3.5,  4.0,  0.06, 0.13, 0.06, 0.05, 0.13, 0.06, 0.02, 0.13, 0.14, 0.15, 0.08]),
    }

    for label_idx, cls in enumerate(CLASSES):
        means, stds = profiles[cls]
        samples = rng.normal(loc=means, scale=stds, size=(samples_per_class, len(FEATURE_NAMES)))
        samples[:, 0] = np.clip(samples[:, 0], 0.05, 0.45)
        samples[:, 1] = np.clip(samples[:, 1], 0.0, 60.0)
        samples[:, 2] = np.clip(samples[:, 2], -45.0, 35.0)
        samples[:, 3:] = np.clip(samples[:, 3:], 0.0, 1.0)
        X.append(samples)
        y.append(np.full(samples_per_class, label_idx))

    X = np.vstack(X)
    y = np.concatenate(y)

    # Gộp dữ liệu webcam thật do người dùng tự ghi (nếu có)
    real_csv = os.path.join(os.path.dirname(__file__), "real_webcam_samples.csv")
    real_count = 0
    if os.path.exists(real_csv):
        with open(real_csv, "r", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            real_X, real_y = [], []
            for row in reader:
                lbl = row.get("label", "").strip().upper()
                if lbl in CLASSES:
                    vec = [float(row.get(k, 0.0)) for k in FEATURE_NAMES]
                    for _ in range(6):
                        real_X.append(vec)
                        real_y.append(CLASSES.index(lbl))
                    real_count += 1
            if real_X:
                X = np.vstack([X, np.array(real_X)])
                y = np.concatenate([y, np.array(real_y)])
    return X, y, real_count

def train_and_evaluate():
    X, y, real_count = generate_facs_dataset()
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    models = {
        "RandomForest (Chinh)": RandomForestClassifier(n_estimators=180, max_depth=14, random_state=42),
        "MLP Neural Net": MLPClassifier(hidden_layer_sizes=(64, 32), max_iter=400, random_state=42),
        "SVM (RBF Kernel)": SVC(kernel="rbf", probability=True, random_state=42),
    }

    benchmark = {}
    best_model = None
    report = {}
    for name, clf in models.items():
        clf.fit(X_train, y_train)
        preds = clf.predict(X_test)
        acc = round(float(accuracy_score(y_test, preds)), 4)
        f1 = round(float(f1_score(y_test, preds, average="macro")), 4)
        benchmark[name] = {"accuracy": acc, "macro_f1": f1}
        if name.startswith("RandomForest"):
            best_model = clf
            report = classification_report(y_test, preds, target_names=CLASSES, output_dict=True)

    artifact_dir = os.path.join(os.path.dirname(__file__), "..", "app", "artifacts")
    os.makedirs(artifact_dir, exist_ok=True)
    model_path = os.path.join(artifact_dir, "affect_classifier.joblib")
    joblib.dump({"model": best_model, "classes": CLASSES, "features": FEATURE_NAMES}, model_path)

    summary = {
        "total_samples": int(len(y)),
        "real_webcam_samples_merged": real_count,
        "model_comparison": benchmark,
        "random_forest_per_class": {c: {k: round(v, 4) for k, v in report[c].items()} for c in CLASSES},
        "saved_model_path": os.path.abspath(model_path)
    }
    print(json.dumps(summary, indent=2, ensure_ascii=False))
    return summary

if __name__ == "__main__":
    train_and_evaluate()
