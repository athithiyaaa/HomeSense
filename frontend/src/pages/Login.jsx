import { useState } from "react";
import { Link, useNavigate } from "react-router-dom"; // Added Link import
import { authService } from "../services/authService";

const Login = () => {
  const navigate = useNavigate();

  // Form State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // UI States for loading and errors
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      // Make the REAL API call to your backend
      const userData = await authService.login(email, password);

      // Save the real JWT token
      localStorage.setItem("token", userData.token);

      // --- THE NEW TRAFFIC COP LOGIC ---
      if (userData.home) {
        // They already belong to a home, send to dashboard!
        navigate("/dashboard");
      } else {
        // They don't have a home yet, force them to set one up!
        navigate("/home-setup");
      }
      // ---------------------------------
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth-page">
      {/* Top Navigation */}
      <nav className="top-nav">
        <Link to="/" className="logo">
          HomeSense
        </Link>
        <div className="nav-buttons">
          <Link to="/register" className="btn-secondary">
            Register
          </Link>
        </div>
      </nav>

      {/* Main Form Container */}
      <div className="center-area">
        <div className="auth-card">
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Log in to manage your household.</p>

          {/* Error Message Banner */}
          {error && (
            <div
              className="error-message"
              style={{
                color: "#c0392b",
                backgroundColor: "#ffebee",
                padding: "10px",
                borderRadius: "6px",
                marginBottom: "15px",
                fontWeight: "bold",
                textAlign: "center",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={email} // FIXED: bound directly to email state
                onChange={(e) => setEmail(e.target.value)} // FIXED: updates email state
                placeholder="jane@example.com"
                required
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={password} // FIXED: bound directly to password state
                onChange={(e) => setPassword(e.target.value)} // FIXED: updates password state
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="btn-primary" disabled={isLoading}>
              {isLoading ? "Verifying..." : "Login"}
            </button>
          </form>

          <p className="auth-footer">
            Don't have an account? <Link to="/register">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
