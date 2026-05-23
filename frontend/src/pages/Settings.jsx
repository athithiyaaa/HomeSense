import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Settings.css";

const Settings = () => {
  const navigate = useNavigate();

  // State for Preferences
  const [aiEnabled, setAiEnabled] = useState(true);

  // Handlers
  const handleToggleAI = () => {
    setAiEnabled(!aiEnabled);
    // --- SIMULATING BACKEND RESPONSE ---
    console.log(`AI Suggestions are now ${!aiEnabled ? "ON" : "OFF"}`);
  };

  const handleLeaveHome = () => {
    const confirmLeave = window.confirm(
      "Are you sure you want to leave your household? You will lose access to all shared tasks and insights.",
    );
    if (confirmLeave) {
      console.log("User left household. Redirecting to setup...");
      navigate("/home-setup");
    }
  };

  const handleDeleteAccount = () => {
    const confirmDelete = window.confirm(
      "WARNING: Are you absolutely sure you want to delete your account? This action cannot be undone.",
    );
    if (confirmDelete) {
      console.log("Account deleted. Redirecting to register...");
      localStorage.removeItem("token");
      navigate("/register");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="settings-page">
      {/* Top Navigation */}
      <nav className="top-nav">
        <Link to="/dashboard" className="logo">
          HomeSense
        </Link>
        <div className="nav-buttons">
          <Link
            to="/profile"
            className="btn-secondary"
            style={{ marginRight: "10px" }}
          >
            Profile
          </Link>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <main className="settings-container">
        <header className="settings-header">
          <h2>Account Settings</h2>
          <p>Manage your preferences and household access.</p>
        </header>

        <div className="settings-grid">
          {/* Preferences Card */}
          <div className="settings-card">
            <h3>App Preferences</h3>
            <p className="card-subtitle">
              Customize your HomeSense experience.
            </p>

            <div className="settings-list">
              <div className="setting-item">
                <div className="setting-info">
                  <h4>✨ AI Automation & Suggestions</h4>
                  <p>
                    Allow HomeSense Intelligence to auto-detect priorities and
                    suggest task schedules.
                  </p>
                </div>

                {/* Custom CSS Toggle Switch */}
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={aiEnabled}
                    onChange={handleToggleAI}
                  />
                  <span className="slider round"></span>
                </label>
              </div>
            </div>
          </div>

          {/* Danger Zone Card */}
          <div className="settings-card danger-zone">
            <h3>Danger Zone</h3>
            <p className="card-subtitle">
              Destructive actions for your account.
            </p>

            <div className="settings-list">
              <div className="setting-item">
                <div className="setting-info">
                  <h4>Leave Household</h4>
                  <p>
                    Remove yourself from your current home. You will need a new
                    invite code to rejoin.
                  </p>
                </div>
                <button onClick={handleLeaveHome} className="btn-warning">
                  Leave Home
                </button>
              </div>

              <div className="setting-item border-top">
                <div className="setting-info">
                  <h4 className="text-danger">Delete Account</h4>
                  <p>
                    Permanently delete your account and personal data from
                    HomeSense.
                  </p>
                </div>
                <button onClick={handleDeleteAccount} className="btn-danger">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Settings;
