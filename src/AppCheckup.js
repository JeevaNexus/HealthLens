// src/App.js
import React, { useEffect, useState } from "react";
import * as tf from "@tensorflow/tfjs";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css"; // optional: for any small CSS tweaks

/* ----------------------------
  Disease configuration
  - id: used for model path (public/models/<id>/model.json)
  - name: display name
  - inputs: list of inputs (key, label, type)
  - weights: used for fallback heuristic (same order as inputs)
----------------------------*/
const DISEASES = [
  {
    id: "diabetes",
    name: "Diabetes",
    inputs: [
      { key: "age", label: "Age (years)", type: "number" },
      { key: "bmi", label: "BMI", type: "number" },
      { key: "family", label: "Family history (yes/no)", type: "bool" },
      { key: "thirst", label: "Excessive thirst (yes/no)", type: "bool" },
      { key: "urine", label: "Frequent urination (yes/no)", type: "bool" },
    ],
    weights: [0.12, 0.2, 0.3, 0.18, 0.2],
  },

  {
    id: "hypertension",
    name: "Hypertension (High BP)",
    inputs: [
      { key: "age", label: "Age (years)", type: "number" },
      { key: "sbp", label: "Systolic BP (mmHg)", type: "number" },
      { key: "dbp", label: "Diastolic BP (mmHg)", type: "number" },
      { key: "smoke", label: "Smoker (yes/no)", type: "bool" },
    ],
    weights: [0.15, 0.35, 0.25, 0.25],
  },

  {
    id: "heart_disease",
    name: "Heart Disease",
    inputs: [
      { key: "age", label: "Age (years)", type: "number" },
      { key: "chol", label: "Cholesterol (mg/dL)", type: "number" },
      { key: "chest", label: "Chest pain (yes/no)", type: "bool" },
      { key: "bp", label: "Systolic BP (mmHg)", type: "number" },
    ],
    weights: [0.12, 0.25, 0.35, 0.28],
  },

  {
    id: "asthma",
    name: "Asthma",
    inputs: [
      { key: "age", label: "Age (years)", type: "number" },
      { key: "wheeze", label: "Wheezing (yes/no)", type: "bool" },
      { key: "cough", label: "Coughing (yes/no)", type: "bool" },
      { key: "allergy", label: "Allergy history (yes/no)", type: "bool" },
    ],
    weights: [0.1, 0.35, 0.3, 0.25],
  },

  {
    id: "copd",
    name: "COPD",
    inputs: [
      { key: "age", label: "Age (years)", type: "number" },
      { key: "smoke", label: "Smoker (yes/no)", type: "bool" },
      { key: "cough", label: "Chronic cough (yes/no)", type: "bool" },
      { key: "breath", label: "Shortness of breath (yes/no)", type: "bool" },
    ],
    weights: [0.12, 0.4, 0.24, 0.24],
  },

  {
    id: "pneumonia",
    name: "Pneumonia",
    inputs: [
      { key: "temp", label: "Body Temp (°C)", type: "number" },
      { key: "cough", label: "Cough (yes/no)", type: "bool" },
      { key: "breath", label: "Difficulty breathing (yes/no)", type: "bool" },
      { key: "chest_pain", label: "Chest pain (yes/no)", type: "bool" },
    ],
    weights: [0.25, 0.25, 0.3, 0.2],
  },

  {
    id: "tuberculosis",
    name: "Tuberculosis",
    inputs: [
      { key: "prolonged_cough", label: "Cough >2 weeks (yes/no)", type: "bool" },
      { key: "weight_loss", label: "Unexplained weight loss (yes/no)", type: "bool" },
      { key: "night_sweats", label: "Night sweats (yes/no)", type: "bool" },
      { key: "fever", label: "Fever (yes/no)", type: "bool" },
    ],
    weights: [0.3, 0.25, 0.2, 0.25],
  },

  {
    id: "malaria",
    name: "Malaria",
    inputs: [
      { key: "fever", label: "High fever (yes/no)", type: "bool" },
      { key: "chills", label: "Chills (yes/no)", type: "bool" },
      { key: "sweating", label: "Excessive sweating (yes/no)", type: "bool" },
      { key: "travel", label: "Travel to endemic area (yes/no)", type: "bool" },
    ],
    weights: [0.35, 0.25, 0.2, 0.2],
  },

  {
    id: "dengue",
    name: "Dengue",
    inputs: [
      { key: "fever", label: "High fever (yes/no)", type: "bool" },
      { key: "rash", label: "Skin rash (yes/no)", type: "bool" },
      { key: "pain", label: "Severe muscle/joint pain (yes/no)", type: "bool" },
      { key: "bleeding", label: "Bleeding gums (yes/no)", type: "bool" },
    ],
    weights: [0.4, 0.2, 0.25, 0.15],
  },

  {
    id: "covid",
    name: "COVID-19",
    inputs: [
      { key: "fever", label: "Fever (yes/no)", type: "bool" },
      { key: "cough", label: "Dry cough (yes/no)", type: "bool" },
      { key: "smell", label: "Loss of smell (yes/no)", type: "bool" },
      { key: "breath", label: "Shortness of breath (yes/no)", type: "bool" },
    ],
    weights: [0.25, 0.25, 0.25, 0.25],
  },

  {
    id: "influenza",
    name: "Influenza (Flu)",
    inputs: [
      { key: "fever", label: "Fever (yes/no)", type: "bool" },
      { key: "aches", label: "Body aches (yes/no)", type: "bool" },
      { key: "cough", label: "Cough (yes/no)", type: "bool" },
      { key: "tired", label: "Fatigue (yes/no)", type: "bool" },
    ],
    weights: [0.3, 0.25, 0.25, 0.2],
  },

  {
    id: "hepatitis",
    name: "Hepatitis",
    inputs: [
      { key: "jaundice", label: "Yellowing of eyes/skin (yes/no)", type: "bool" },
      { key: "urine", label: "Dark urine (yes/no)", type: "bool" },
      { key: "abdominal", label: "Abdominal pain (yes/no)", type: "bool" },
      { key: "loss_app", label: "Loss of appetite (yes/no)", type: "bool" },
    ],
    weights: [0.35, 0.25, 0.2, 0.2],
  },

  {
    id: "kidney",
    name: "Kidney Disease",
    inputs: [
      { key: "swelling", label: "Swelling of legs/eyes (yes/no)", type: "bool" },
      { key: "urine", label: "Changes in urine (yes/no)", type: "bool" },
      { key: "fatigue", label: "Fatigue (yes/no)", type: "bool" },
      { key: "bp", label: "High blood pressure (yes/no)", type: "bool" },
    ],
    weights: [0.3, 0.25, 0.2, 0.25],
  },

  {
    id: "liver",
    name: "Liver Disease",
    inputs: [
      { key: "jaundice", label: "Jaundice (yes/no)", type: "bool" },
      { key: "abdominal", label: "Abdominal pain (yes/no)", type: "bool" },
      { key: "nausea", label: "Nausea (yes/no)", type: "bool" },
      { key: "weight", label: "Unexplained weight loss (yes/no)", type: "bool" },
    ],
    weights: [0.35, 0.25, 0.2, 0.2],
  },

  {
    id: "stroke",
    name: "Stroke",
    inputs: [
      { key: "face", label: "Facial droop (yes/no)", type: "bool" },
      { key: "arm", label: "Arm weakness (yes/no)", type: "bool" },
      { key: "speech", label: "Speech difficulty (yes/no)", type: "bool" },
      { key: "sudden", label: "Sudden severe headache (yes/no)", type: "bool" },
    ],
    weights: [0.3, 0.3, 0.25, 0.15],
  },

  {
    id: "arthritis",
    name: "Arthritis",
    inputs: [
      { key: "joint", label: "Joint pain (yes/no)", type: "bool" },
      { key: "stiff", label: "Morning stiffness (yes/no)", type: "bool" },
      { key: "swelling", label: "Joint swelling (yes/no)", type: "bool" },
      { key: "age", label: "Age (years)", type: "number" },
    ],
    weights: [0.35, 0.25, 0.25, 0.15],
  },

  {
    id: "thyroid",
    name: "Thyroid Disorder",
    inputs: [
      { key: "weight", label: "Weight change (yes/no)", type: "bool" },
      { key: "tired", label: "Fatigue (yes/no)", type: "bool" },
      { key: "cold", label: "Sensitivity to cold (yes/no)", type: "bool" },
      { key: "hair", label: "Hair loss (yes/no)", type: "bool" },
    ],
    weights: [0.25, 0.25, 0.25, 0.25],
  },

  {
    id: "anemia",
    name: "Anemia",
    inputs: [
      { key: "fatigue", label: "Fatigue (yes/no)", type: "bool" },
      { key: "pale", label: "Pale skin (yes/no)", type: "bool" },
      { key: "breath", label: "Shortness of breath (yes/no)", type: "bool" },
      { key: "hb", label: "Hemoglobin (g/dL) - if known else 0", type: "number" },
    ],
    weights: [0.3, 0.25, 0.25, 0.2],
  },

  {
    id: "cancer",
    name: "Cancer (general)",
    inputs: [
      { key: "weight", label: "Unexplained weight loss (yes/no)", type: "bool" },
      { key: "fatigue", label: "Fatigue (yes/no)", type: "bool" },
      { key: "pain", label: "Persistent pain (yes/no)", type: "bool" },
      { key: "lump", label: "Palpable lump (yes/no)", type: "bool" },
    ],
    weights: [0.3, 0.25, 0.25, 0.2],
  },

  {
    id: "uti",
    name: "Urinary Tract Infection (UTI)",
    inputs: [
      { key: "burn", label: "Burning while urinating (yes/no)", type: "bool" },
      { key: "freq", label: "Frequent urination (yes/no)", type: "bool" },
      { key: "fever", label: "Fever (yes/no)", type: "bool" },
      { key: "urine", label: "Cloudy/dark urine (yes/no)", type: "bool" },
    ],
    weights: [0.3, 0.25, 0.25, 0.2],
  },

  {
    id: "gastro",
    name: "Gastroenteritis",
    inputs: [
      { key: "diarrhea", label: "Diarrhea (yes/no)", type: "bool" },
      { key: "vomit", label: "Vomiting (yes/no)", type: "bool" },
      { key: "fever", label: "Fever (yes/no)", type: "bool" },
      { key: "abdo", label: "Abdominal pain (yes/no)", type: "bool" },
    ],
    weights: [0.35, 0.25, 0.2, 0.2],
  },
];

/* Helper utilities */
const boolToNum = (v) => (v ? 1.0 : 0.0);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

function App() {
  const [selectedDiseaseId, setSelectedDiseaseId] = useState(DISEASES[0].id);
  const [values, setValues] = useState({});
  const [model, setModel] = useState(null);
  const [loadingModel, setLoadingModel] = useState(false);
  const [result, setResult] = useState(null);
  const [statusMsg, setStatusMsg] = useState("No model loaded (using fallback)");

  // When disease changes, reset values and try to load a model if available
  useEffect(() => {
    const cfg = DISEASES.find((d) => d.id === selectedDiseaseId);
    // initialize default values
    const init = {};
    cfg.inputs.forEach((inp) => {
      init[inp.key] = inp.type === "bool" ? false : "";
    });
    setValues(init);
    setResult(null);
    attemptLoadModel(selectedDiseaseId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDiseaseId]);

  async function attemptLoadModel(diseaseId) {
    setModel(null);
    setLoadingModel(true);
    setStatusMsg("Loading model...");
    try {
      // Try both locations: public/models/<id>/model.json OR public/models/<id>.json
      // In CRA, public/ is served as root, so path '/models/<id>/model.json'
      const url1 = `/models/${diseaseId}/model.json`;
      const url2 = `/models/${diseaseId}.json`;
      try {
        const m = await tf.loadLayersModel(url1);
        setModel(m);
        setStatusMsg(`Model loaded: ${diseaseId}`);
      } catch (err1) {
        try {
          const m2 = await tf.loadLayersModel(url2);
          setModel(m2);
          setStatusMsg(`Model loaded: ${diseaseId}`);
        } catch (err2) {
          // no model found
          setModel(null);
          setStatusMsg("No TF model available; using fallback heuristic");
        }
      }
    } catch (e) {
      setModel(null);
      setStatusMsg("No TF model available; using fallback heuristic");
    } finally {
      setLoadingModel(false);
    }
  }

  const handleChange = (key, val, type) => {
    setValues((p) => ({ ...p, [key]: type === "bool" ? !p[key] : val }));
  };

  const predict = async () => {
    const cfg = DISEASES.find((d) => d.id === selectedDiseaseId);
    // validate numeric required fields
    for (const inp of cfg.inputs) {
      if (inp.type === "number" && (values[inp.key] === "" || values[inp.key] === null || isNaN(Number(values[inp.key])))) {
        alert(`Please enter a valid value for "${inp.label}"`);
        return;
      }
    }

    // Prepare input array in the order of cfg.inputs
    const inputArray = cfg.inputs.map((inp) => {
      if (inp.type === "number") return Number(values[inp.key]) || 0;
      return boolToNum(values[inp.key]);
    });

    // If model loaded, run TF.js model first
    if (model) {
      try {
        // Convert inputs to normalized floats if needed.
        // NOTE: Your TF model must expect the same feature order & scaling as used here.
        const tensor = tf.tensor2d([inputArray], [1, inputArray.length]);
        const out = model.predict(tensor);
        let probs;
        if (Array.isArray(out)) {
          // handle multiple outputs
          probs = await out[0].data();
        } else {
          probs = await out.data();
        }
        // take first element
        let p = probs[0];
        // If model returns logits, apply sigmoid
        if (p < 0 || p > 1) p = 1 / (1 + Math.exp(-p));
        p = clamp(p);
        const yesNo = p >= 0.5 ? "YES" : "NO";
        setResult({
          probability: Math.round(p * 100),
          yesNo,
          explanation: `Model probability ${Math.round(p * 100)}%`,
        });
        return;
      } catch (e) {
        console.error("Model prediction failed:", e);
        // Fall through to fallback
      }
    }

    // Fallback heuristic predictor
    const p = fallbackPredict(cfg, inputArray);
    const yesNo = p >= 0.5 ? "YES" : "NO";
    setResult({
      probability: Math.round(p * 100),
      yesNo,
      explanation: `Fallback heuristic probability ${Math.round(p * 100)}%`,
    });
  };

  function fallbackPredict(cfg, inputArray) {
    // Weighted sum using cfg.weights (must align with inputs).
    const weights = cfg.weights || inputArray.map(() => 1 / inputArray.length);
    let sum = 0;
    let wSum = 0;
    for (let i = 0; i < inputArray.length; i++) {
      const val = inputArray[i];
      // For numeric fields we try to normalize roughly:
      let normalized = val;
      // rough normalization heuristics:
      const key = cfg.inputs[i].key;
      if (cfg.inputs[i].type === "number") {
        // common numbers: age(0..100), temp(35..42), bp, cholesterol, hb, bmi
        if (key === "age") normalized = clamp(val / 100);
        else if (key.includes("temp") || key === "temp" || key === "fever") normalized = clamp((val - 35) / 10); // map 35..45 to 0..1
        else if (key.includes("bp") || key === "sbp" || key === "dbp") normalized = clamp((val - 80) / 80); // 80..160
        else if (key === "chol") normalized = clamp(val / 300);
        else if (key === "bmi") normalized = clamp((val - 15) / 25); // 15..40
        else if (key === "hb") normalized = val > 0 ? clamp((14 - val) / 7) : 0; // lower hb -> more anemia risk
        else normalized = clamp(val / 100);
      } else {
        // boolean already 0 or 1
        normalized = val;
      }
      const w = weights[i] ?? 1;
      sum += normalized * w;
      wSum += w;
    }
    const raw = wSum > 0 ? sum / wSum : 0;
    // small non-linear transform to spread probabilities
    const prob = clamp(0.05 + 0.9 * raw);
    return prob;
  }

  const cfg = DISEASES.find((d) => d.id === selectedDiseaseId);

  return (
    <div className="container py-4">
      <div className="row">
        {/* Left: disease list */}
        <div className="col-md-4">
          <div className="card shadow-sm mb-3 card-glass">
            <div className="card-body">
              <h5 className="card-title">Select Disease</h5>
              <p className="mb-4 small">21 major diseases — choose one to assess</p>
              <div className="list-group">
                {DISEASES.map((d) => (
                  <button
                    key={d.id}
                    className={`list-group-item list-group-item-action ${selectedDiseaseId === d.id ? "active" : ""}`}
                    onClick={() => setSelectedDiseaseId(d.id)}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: form & results */}
        <div className="col-md-8">
          <div className="card shadow-sm card-glass">
            <div className="card-body">
              <h4 className="card-title">{cfg.name}</h4>
              <p className="text-muted">Fill inputs below and press <strong>Predict</strong>.</p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  predict();
                }}
              >
                <div className="row">
                  {cfg.inputs.map((inp) => (
                    <div className="col-md-6 mb-3" key={inp.key}>
                      {inp.type === "bool" ? (
                        <div className="form-check form-switch">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id={`${cfg.id}_${inp.key}`}
                            checked={!!values[inp.key]}
                            onChange={() => handleChange(inp.key, null, "bool")}
                          />
                          <label className="form-check-label" htmlFor={`${cfg.id}_${inp.key}`}>
                            {inp.label}
                          </label>
                        </div>
                      ) : (
                        <>
                          <label className="form-label">{inp.label}</label>
                          <input
                            type="number"
                            className="form-control"
                            value={values[inp.key]}
                            onChange={(e) => handleChange(inp.key, e.target.value, "number")}
                            placeholder={inp.type === "number" ? "Enter number" : ""}
                          />
                        </>
                      )}
                    </div>
                  ))}
                </div>

                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-outline-secondary" disabled={loadingModel}>
                    {loadingModel ? "Loading model..." : "Predict"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setValues((p) => {
                        const newV = { ...p };
                        Object.keys(newV).forEach((k) => {
                          newV[k] = cfg.inputs.find((i) => i.key === k).type === "bool" ? false : "";
                        });
                        return newV;
                      });
                      setResult(null);
                    }}
                  >
                    Clear
                  </button>
                </div>
              {statusMsg && <p className="mt-3 text-muted small">{statusMsg}</p>}
              </form>

              {/* Result box */}
              {result && (
                <div className="mt-4">
                  <div className="alert">
                    <h5>
                      Prediction:{" "}
                      <span className={`badge ${result.yesNo === "YES" ? "bg-danger" : "bg-success"}`}>
                        {result.yesNo}
                      </span>
                    </h5>
                    <p className="mb-1"><strong>Probability:</strong> {result.probability}%</p>
                    <p className="mb-0"><strong>Note:</strong> {result.explanation}</p>
                  </div>
                </div>
              )}

    
            </div>
          </div>

         
        </div>
      </div>
    </div>
  );
}

export default App;
