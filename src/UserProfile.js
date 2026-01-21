import React, { useEffect, useState } from "react";
import axios from "axios";

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const [saving, setSaving] = useState(false);
  const BACKEND_URL = "http://localhost:5000";

  useEffect(() => {
    // Basic bootstrapping from localStorage after login
    const uid = localStorage.getItem("uid");
    const token = localStorage.getItem("token");
    if (!uid || !token) return;
    // There's no GET user endpoint in backend; we rely on saved minimal info or allow editing fields directly.
    // For now, set a skeleton user to edit name/mobile if needed.
    setUser({ _id: uid, email: "", name: "", mobile: "", checkups: [] });
  }, []);

  const updateProfile = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `${BACKEND_URL}/user/${user._id}`,
        { name: user.name, mobile: user.mobile },
        { headers: { Authorization: token } }
      );
      setUser(res.data);
    } catch (e) {
      alert(e.response?.data?.msg || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="container py-5 text-center">
        <p className="text-muted">Please login to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <div className="d-flex align-items-center mb-3">
                <i className="bi bi-person-circle fs-1 me-3"></i>
                <div>
                  <h3 className="mb-0">Your Profile</h3>
                  <small className="text-muted">Manage your basic details</small>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6 mb-3">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    className="form-control"
                    value={user.name}
                    onChange={(e) => setUser({ ...user, name: e.target.value })}
                  />
                </div>
                <div className="col-md-6 mb-3">
                  <label className="form-label">Mobile</label>
                  <input
                    type="text"
                    className="form-control"
                    value={user.mobile}
                    onChange={(e) => setUser({ ...user, mobile: e.target.value })}
                  />
                </div>
                <div className="col-md-12 mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" className="form-control" value={user.email} readOnly />
                </div>
              </div>

              <div className="d-flex gap-2">
                <button className="btn btn-primary" onClick={updateProfile} disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  className="btn btn-outline-danger ms-auto"
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("uid");
                    window.location.href = "/auth";
                  }}
                >
                  Logout
                </button>
              </div>

              <hr className="my-4" />
              <h5 className="mb-2">Checkup History</h5>
              {user.checkups && user.checkups.length > 0 ? (
                <ul className="list-group">
                  {user.checkups.map((c, idx) => (
                    <li key={idx} className="list-group-item d-flex justify-content-between">
                      <span>{new Date(c.date).toLocaleDateString()}</span>
                      <span className="text-muted">{c.report}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No checkups yet.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


