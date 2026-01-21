import os
import random
import numpy as np
import pandas as pd
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score

# for reproducibility
SEED = 42
random.seed(SEED)
np.random.seed(SEED)
tf.random.set_seed(SEED)

# -- disease config: must match the frontend feature keys & order --
DISEASES = [
    {
        "id": "diabetes",
        "name": "Diabetes",
        "inputs": ["age", "bmi", "family", "thirst", "urine"],  # number/number/bool/bool/bool
    },
    {
        "id": "hypertension",
        "name": "Hypertension",
        "inputs": ["age", "sbp", "dbp", "smoke"],
    },
    {
        "id": "covid",
        "name": "COVID-19",
        "inputs": ["fever", "cough", "smell", "breath"],
    },
    # add more disease configs from your list as needed...
]

OUTPUT_DIR = "models"
os.makedirs(OUTPUT_DIR, exist_ok=True)


def synthesize_dataset(disease_id, inputs, n=2000):
    """
    Produce a synthetic dataset matching the given inputs.
    Returns X (n x m) and y (n,)
    - numeric features are floating values in expected ranges
    - bool features are 0/1
    The synthetic generation encodes simple rules so the model can learn something.
    """
    X = []
    y = []

    for i in range(n):
        row = []
        risk_score = 0.0

        for key in inputs:
            val = 0.0
            # heuristics for synthetic generation — keep consistent with frontend normalizations
            if key == "age":
                val = np.random.randint(10, 90)  # 10..89
                # older increases risk slightly
                risk_score += max(0, (val - 40) / 50.0) * 0.3
            elif key == "bmi":
                val = round(np.random.normal(26, 5), 1)  # average 26
                risk_score += max(0, (val - 25) / 20.0) * 0.25
            elif key in ("sbp", "dbp", "bp", "bp_sys"):
                val = np.random.randint(90, 170)
                risk_score += max(0, (val - 120) / 100.0) * 0.35
            elif key in ("chol",):
                val = np.random.randint(140, 300)
                risk_score += max(0, (val - 180) / 200.0) * 0.25
            elif key in ("hb",):
                # lower hb -> more chance for anemia
                val = round(np.random.normal(13.5, 1.8), 1)
                risk_score += max(0, (14 - val) / 10.0) * 0.35
            elif key in ("fever", "thirst", "urine", "cough", "smell", "breath", "smoke", "family", "chest", "wheeze"):
                # boolean symptoms
                val = 1 if random.random() < 0.2 + 0.4 * random.random() else 0
                # if symptom present, increase risk for synthetic ground-truth depending on symptom
                if val == 1:
                    risk_score += 0.25
            else:
                # default numeric
                val = round(np.random.uniform(0, 1), 2)

            row.append(val)

        # Make binary label based on risk_score + random noise
        prob = 1.0 / (1.0 + np.exp(-6 * (risk_score - 0.4)))  # sharpen sigmoid
        label = 1 if random.random() < prob else 0

        X.append(row)
        y.append(label)

    X = np.array(X, dtype=np.float32)
    y = np.array(y, dtype=np.int32)
    return X, y


def build_model(input_dim):
    """Simple dense model for binary classification"""
    model = keras.Sequential(
        [
            layers.Input(shape=(input_dim,)),
            layers.Dense(32, activation="relu"),
            layers.Dropout(0.2),
            layers.Dense(16, activation="relu"),
            layers.Dense(1, activation="sigmoid"),
        ]
    )
    model.compile(optimizer="adam", loss="binary_crossentropy", metrics=["accuracy"])
    return model


def normalize_features(X, keys):
    """
    Normalize columns matching heuristics used in frontend.
    Returns X_norm and a dict of scaling params if needed.
    """
    Xn = X.copy().astype(np.float32)
    for i, k in enumerate(keys):
        if k == "age":
            Xn[:, i] = Xn[:, i] / 100.0
        elif k in ("bmi",):
            # 15..45 -> 0..1
            Xn[:, i] = (Xn[:, i] - 15.0) / 30.0
        elif k in ("sbp", "dbp"):
            Xn[:, i] = (Xn[:, i] - 80.0) / 100.0
        elif k in ("chol",):
            Xn[:, i] = Xn[:, i] / 300.0
        elif k in ("temp", "fever"):
            Xn[:, i] = (Xn[:, i] - 35.0) / 10.0
        elif k in ("hb",):
            Xn[:, i] = (14 - Xn[:, i]) / 7.0
        else:
            # leave booleans and unknown numbers as-is
            pass
        # clamp
        Xn[:, i] = np.clip(Xn[:, i], 0.0, 1.0)
    return Xn


def train_and_save_for_disease(d):
    print(f"\n=== Training model for {d['id']} ({d['name']}) ===")
    X, y = synthesize_dataset(d["id"], d["inputs"], n=3000)
    Xn = normalize_features(X, d["inputs"])
    X_train, X_test, y_train, y_test = train_test_split(Xn, y, test_size=0.2, random_state=SEED)

    model = build_model(Xn.shape[1])
    history = model.fit(X_train, y_train, epochs=12, batch_size=64, validation_split=0.1, verbose=1)

    # evaluate
    preds = model.predict(X_test).ravel()
    pred_labels = (preds >= 0.5).astype(int)
    acc = accuracy_score(y_test, pred_labels)
    try:
        auc = roc_auc_score(y_test, preds)
    except Exception:
        auc = None
    print(f"Test accuracy: {acc:.4f}  AUC: {auc:.4f}" if auc is not None else f"Test accuracy: {acc:.4f}")

    # Save keras model
    out_dir = os.path.join(OUTPUT_DIR, d["id"])
    os.makedirs(out_dir, exist_ok=True)
    model_path = os.path.join(out_dir, "model.h5")
    model.save(model_path)
    print(f"Saved model to: {model_path}")

    # Save a small sample CSV mapping for debugging / inference normalization
    meta = {
        "inputs": d["inputs"],
        "notes": "Normalization used: age/100, bmi:(-15)/30, sbp:(-80)/100, chol/300, temp:(-35)/10, hb:(14-hb)/7"
    }
    pd.DataFrame({"key": d["inputs"]}).to_csv(os.path.join(out_dir, "inputs.csv"), index=False)
    # Save training history
    hist_df = pd.DataFrame(history.history)
    hist_df.to_csv(os.path.join(out_dir, "history.csv"), index=False)

    # Optionally convert to TFLite within Python
    tflite_path = os.path.join(out_dir, "model.tflite")
    try:
        converter = tf.lite.TFLiteConverter.from_keras_model(model)
        converter.optimizations = [tf.lite.Optimize.DEFAULT]
        tflite_model = converter.convert()
        with open(tflite_path, "wb") as f:
            f.write(tflite_model)
        print(f"Saved TFLite model to: {tflite_path}")
    except Exception as e:
        print("TFLite conversion failed:", e)

    return model_path


if __name__ == "__main__":
    # Train a model for each disease in the list
    for d in DISEASES:
        train_and_save_for_disease(d)

    print("\nAll done. Models saved under ./models/<disease_id>/model.h5 and model.tflite (if conversion succeeded).")
    print("To convert to TFJS format (command-line):")
    print("  tensorflowjs_converter --input_format=keras models/<disease_id>/model.h5 public/models/<disease_id>/model.json")
    print("\nOr using the python tensorflowjs API (if installed):")
    print("  import tensorflowjs as tfjs; tfjs.converters.save_keras_model(model, 'public/models/<disease_id>')")

