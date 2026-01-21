import React from "react";
import { Link } from "react-router-dom";

export default function HomePage() {
  return (
    <div className="container py-5 text-center d-flex flex-column align-items-center justify-content-center" style={{ minHeight: '80vh' }}>
      <div className="mx-auto" style={{ maxWidth: 720 }}>
        <h1 className="mb-3 fw-bold">HealthLens AI</h1>
        <p className="mb-4">Your AI health checkup assistant</p>
      </div>
      <div className="mx-auto mt-3 text-start" style={{ maxWidth: 860 }}>
        <h4 className="mb-3">How it works:</h4>
        <p className="mb-4">
          The app first tries to load a TensorFlow.js model from <code>/models/&lt;diseaseId&gt;/model.json</code> or <code>/models/&lt;diseaseId&gt;.json</code>.
          If not found, a built-in heuristic computes a probability from your inputs. All processing happens locally in your browser.
        </p>
      </div>
      <div className="mt-4">
        <Link to="/checkup" className="btn btn-outline-secondary">
          <i className="bi bi-activity me-2"></i>
          Start Checkup
        </Link>
      </div>
    </div>
  );
}
