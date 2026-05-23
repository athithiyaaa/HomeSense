import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { homeService } from "../services/homeService"; // 1. Import the service
import "./HomeSetup.css";

const HomeSetup = () => {
  const navigate = useNavigate();

  // State for the two different forms
  const [homeName, setHomeName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false); // 2. Add loading state

  // Handler for Creating a Home
  const handleCreateHome = async (e) => {
    // 3. Make async
    e.preventDefault();
    setError("");

    if (!homeName) {
      setError("Please enter a name for your new home.");
      return;
    }

    setIsLoading(true);

    try {
      // 4. Call the real backend API
      await homeService.createHome(homeName);
      // If successful, redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handler for Joining a Home
  const handleJoinHome = async (e) => {
    // 3. Make async
    e.preventDefault();
    setError("");

    if (!inviteCode) {
      setError("Please enter an invite code.");
      return;
    }

    setIsLoading(true);

    try {
      // 4. Call the real backend API (force uppercase just in case)
      await homeService.joinHome(inviteCode.toUpperCase());
      // If successful, redirect to dashboard
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Handler to simulate logging out
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <div className="setup-page">
      <nav className="top-nav">
        <div className="logo">HomeSense</div>
        <button onClick={handleLogout} className="btn-secondary">
          Logout
        </button>
      </nav>

      <div className="setup-center-area">
        <div className="setup-header">
          <h2>Welcome to HomeSense!</h2>
          <p>To get started, you need to set up your household.</p>
          {error && (
            <div
              className="setup-error"
              style={{
                color: "#c0392b",
                backgroundColor: "#ffebee",
                padding: "10px",
                borderRadius: "6px",
                fontWeight: "bold",
              }}
            >
              {error}
            </div>
          )}
        </div>

        <div className="setup-grid">
          {/* CREATE HOME CARD */}
          <div className="setup-card">
            <h3>Create a New Home</h3>
            <p>
              Set up a brand new household and invite your roommates or family
              members.
            </p>

            <form onSubmit={handleCreateHome} className="setup-form">
              <div className="input-group">
                <label>Household Name</label>
                <input
                  type="text"
                  value={homeName}
                  onChange={(e) => setHomeName(e.target.value)}
                  placeholder="e.g., The Apartment, Smith Family"
                />
              </div>
              <button
                type="submit"
                className="btn-primary"
                disabled={isLoading}
              >
                {isLoading ? "Creating..." : "Create Home"}
              </button>
            </form>
          </div>

          <div className="divider">
            <span>OR</span>
          </div>

          {/* JOIN HOME CARD */}
          <div className="setup-card">
            <h3>Join Existing Home</h3>
            <p>
              Did someone already set up your home? Enter the invite code they
              gave you.
            </p>

            <form onSubmit={handleJoinHome} className="setup-form">
              <div className="input-group">
                <label>Invite Code</label>
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  placeholder="e.g., A1B2C3"
                  maxLength="6"
                  style={{ textTransform: "uppercase", letterSpacing: "1px" }}
                />
              </div>
              <button
                type="submit"
                className="btn-primary"
                style={{ background: "#818d92" }}
                disabled={isLoading}
              >
                {isLoading ? "Joining..." : "Join Home"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeSetup;
