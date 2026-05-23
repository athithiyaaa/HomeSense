import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userService } from "../services/userService"; // Added service
import { homeService } from "../services/homeService"; // Added service
import "./Profile.css";

const Profile = () => {
  const navigate = useNavigate();

  // 1. REAL DATA STATES
  const [user, setUser] = useState(null);
  const [home, setHome] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [profileError, setProfileError] = useState("");

  // State for password change form
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Fetch real data when the component loads
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const userData = await userService.getProfile();
        setUser(userData);

        if (userData.home) {
          const homeData = await homeService.getMyHome();
          setHome(homeData);
        }
      } catch (err) {
        setProfileError(err.message || "Failed to load profile data.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  // 2. HANDLERS
  const handleChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (
      !passwordData.currentPassword ||
      !passwordData.newPassword ||
      !passwordData.confirmPassword
    ) {
      return setError("Please fill in all password fields.");
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return setError("New passwords do not match.");
    }

    // --- SIMULATING BACKEND RESPONSE ---
    // (Note: To make this real later, we can add an updatePassword function to the userService!)
    console.log("Sending password update to backend...");
    setMessage("Password successfully updated!");

    // Clear form
    setPasswordData({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const copyToClipboard = () => {
    if (home?.inviteCode) {
      navigator.clipboard.writeText(home.inviteCode);
      alert(`Copied Invite Code: ${home.inviteCode}`);
    }
  };

  // Format the MongoDB createdAt timestamp to a readable month/year (e.g., "October 2023")
  const formattedJoinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "N/A";

  if (isLoading) {
    return (
      <div style={{ padding: "50px", textAlign: "center" }}>
        Loading Profile...
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Top Navigation */}
      <nav className="top-nav">
        <Link to="/dashboard" className="logo">
          HomeSense
        </Link>
        <div className="nav-buttons">
          <Link
            to="/dashboard"
            className="btn-secondary"
            style={{ marginRight: "10px" }}
          >
            Dashboard
          </Link>
          <button onClick={handleLogout} className="btn-secondary">
            Logout
          </button>
        </div>
      </nav>

      <main className="profile-container">
        <header className="profile-header">
          <h2>My Profile</h2>
          <p>Manage your personal account settings and household details.</p>
          {profileError && <div className="profile-error">{profileError}</div>}
        </header>

        <div className="profile-grid">
          {/* User & Home Details Card */}
          <div className="profile-card details-card">
            <h3>Account Details</h3>

            <div className="details-section">
              <div className="detail-item">
                <span className="detail-label">Full Name</span>
                <span className="detail-value">{user?.name}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Email Address</span>
                <span className="detail-value">{user?.email}</span>
              </div>

              <div className="detail-item">
                <span className="detail-label">Household Role</span>
                <span
                  className={`role-badge ${user?.role.toLowerCase()}`}
                  style={{ textTransform: "capitalize" }}
                >
                  {user?.role}
                </span>
              </div>
            </div>

            <div className="divider-line"></div>

            <h3>Household Info</h3>
            <div className="details-section">
              <div className="detail-item">
                <span className="detail-label">Home Name</span>
                <span className="detail-value">
                  {home?.name || "No Home Associated"}
                </span>
              </div>

              {/* --- NEW INVITE CODE SECTION --- */}
              {home && (
                <div className="detail-item">
                  <span className="detail-label">Invite Code</span>
                  <span
                    className="detail-value"
                    style={{
                      display: "flex",
                      gap: "10px",
                      alignItems: "center",
                    }}
                  >
                    <strong style={{ letterSpacing: "2px", color: "#2c3e50" }}>
                      {home.inviteCode}
                    </strong>
                    <button
                      onClick={copyToClipboard}
                      className="btn-secondary"
                      style={{ padding: "2px 8px", fontSize: "0.75rem" }}
                    >
                      Copy
                    </button>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Change Password Card */}
          <div className="profile-card password-card">
            <h3>Change Password</h3>
            <p className="card-subtitle">Ensure your account stays secure.</p>

            {error && <div className="profile-error">{error}</div>}
            {message && (
              <div
                className="profile-success"
                style={{ color: "green", marginBottom: "10px" }}
              >
                {message}
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="password-form">
              <div className="input-group">
                <label>Current Password</label>
                <input
                  type="password"
                  name="currentPassword"
                  value={passwordData.currentPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
              </div>

              <div className="input-group">
                <label>New Password</label>
                <input
                  type="password"
                  name="newPassword"
                  value={passwordData.newPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
              </div>

              <div className="input-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={passwordData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
              </div>

              <button type="submit" className="btn-primary update-btn">
                Update Password
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;
