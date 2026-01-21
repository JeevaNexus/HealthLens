import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function ProfilePage() {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState({ email: "", password: "", name: "", mobile: "" });
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const BACKEND_URL = "http://localhost:5000";

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (isSignup) {
        const res = await axios.post(`${BACKEND_URL}/signup`, {
          email: form.email,
          password: form.password,
        });
        alert(res.data.msg);
      } else {
        const res = await axios.post(`${BACKEND_URL}/login`, {
          email: form.email,
          password: form.password,
        });
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("uid", res.data.user._id);
        navigate("/profile");
      }
    } catch (err) {
      alert(err.response?.data?.msg || "Error connecting to backend");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="text-center mb-3">
                <i className="bi bi-heart-pulse-fill fs-1"></i>
                <h3 className="mt-2 mb-0">{isSignup ? "Create account" : "Welcome back"}</h3>
                <p className="text-muted">{isSignup ? "Join HealthLens AI" : "Login to continue"}</p>
              </div>
              <form onSubmit={handleSubmit}>
                {isSignup && (
                  <div className="row">
                    <div className="col-12 mb-3">
                      <label className="form-label">Name</label>
                      <input type="text" name="name" className="form-control" value={form.name} onChange={handleChange} required />
                    </div>
                    <div className="col-12 mb-3">
                      <label className="form-label">Mobile</label>
                      <input type="text" name="mobile" className="form-control" value={form.mobile} onChange={handleChange} required />
                    </div>
                  </div>
                )}
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-envelope"></i></span>
                    <input type="email" name="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
                  </div>
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <div className="input-group">
                    <span className="input-group-text"><i className="bi bi-lock"></i></span>
                    <input type="password" name="password" className="form-control" placeholder="••••••••" value={form.password} onChange={handleChange} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={busy}>
                  {busy ? "Please wait..." : isSignup ? "Create Account" : "Login"}
                </button>
                <button type="button" className="btn btn-link w-100 mt-2" onClick={() => setIsSignup(!isSignup)}>
                  {isSignup ? "Already have an account? Login" : "New here? Sign up"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
