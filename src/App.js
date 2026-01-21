// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import HomePage from "./HomePage";
import AppCheckup from "./AppCheckup";
import ProfilePage from "./ProfilePage";
import UserProfile from "./UserProfile";

function Sidebar() {
  return (
    <div className="app-sidebar app-surface p-3 app-sidebar-fixed">
      <div className="d-flex align-items-center mb-3">
        <Link className="navbar-brand fw-bold me-2 d-flex align-items-center" to="/">
          <i className="bi bi-heart-pulse-fill me-2"></i>
          <span className="d-none d-md-inline">HealthLens AI</span>
        </Link>
        <button
          className="btn btn-outline-light btn-sm ms-auto sidebar-toggle"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#sidebarNav"
          aria-controls="sidebarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <i className="bi bi-list"></i>
        </button>
      </div>
      <div id="sidebarNav" className="collapse d-md-block">
        <ul className="nav nav-pills flex-column gap-2">
          <li className="nav-item">
            <Link className="nav-link d-flex align-items-center gap-2" to="/">
              <i className="bi bi-house-fill"></i>
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link d-flex align-items-center gap-2" to="/checkup">
              <i className="bi bi-activity"></i>
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link d-flex align-items-center gap-2" to="/auth">
              <i className="bi bi-box-arrow-in-right"></i>
            </Link>
          </li>
          <li className="nav-item">
            <Link className="nav-link d-flex align-items-center gap-2" to="/profile">
              <i className="bi bi-person-circle"></i>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer mt-auto py-3 app-surface">
      <div className="container text-center app-footer-disclaimer">
        <span className="text-muted">Disclaimer: This app is for demonstration and educational purposes only. It is not a medical diagnosis tool. Always consult a qualified healthcare professional.</span>
      </div>
    </footer>
  );
}

function App() {
  return (
    <Router>
      <div className="App container-fluid app-layout d-flex">
        <div className="d-none d-md-block" style={{ width: 240 }}>
          <Sidebar />
        </div>
        <div className="flex-grow-1 d-flex flex-column">
          <div className="flex-grow-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/checkup" element={<AppCheckup />} />
              <Route path="/auth" element={<ProfilePage />} />
              <Route path="/profile" element={<UserProfile />} />
            </Routes>
          </div>
          <Footer />
          {/* Bottom nav on mobile */}
          <nav className="d-md-none navbar fixed-bottom bottom-nav">
            <ul className="nav justify-content-around w-100">
              <li className="nav-item"><Link className="nav-link" to="/"><i className="bi bi-house-fill"></i></Link></li>
              <li className="nav-item"><Link className="nav-link" to="/checkup"><i className="bi bi-activity"></i></Link></li>
              <li className="nav-item"><Link className="nav-link" to="/auth"><i className="bi bi-box-arrow-in-right"></i></Link></li>
              <li className="nav-item"><Link className="nav-link" to="/profile"><i className="bi bi-person-circle"></i></Link></li>
            </ul>
          </nav>
        </div>
      </div>
    </Router>
  );
}

export default App;
