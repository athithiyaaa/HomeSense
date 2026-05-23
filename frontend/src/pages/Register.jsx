import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService"; // 1. Import the service
import "./Auth.css";

const Register = () => {
  const navigate = useNavigate();

  // Your existing state setup
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false); // 2. Add loading state

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    // 3. Make this function async
    e.preventDefault();
    setError("");

    // Frontend validation
    try {
      const userData = await authService.register(
        formData.name,
        formData.email,
        formData.password,
      );

      localStorage.setItem("token", userData.token);

      // --- THE NEW TRAFFIC COP LOGIC ---
      // A brand new user will never have a home yet, so we always send them here:
      navigate("/home-setup");
      // ---------------------------------
    } catch (err) {
      setError(err.message);
    }

    setIsLoading(true);

    try {
      // 4. Send data to your real Node.js backend
      const userData = await authService.register(
        formData.name,
        formData.email,
        formData.password,
      );

      // 5. If successful, save the token to local storage
      localStorage.setItem("token", userData.token);

      // 6. Navigate directly to the dashboard
      navigate("/dashboard");
    } catch (err) {
      // Catch backend errors (e.g., "User already exists")
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <nav className="top-nav">
        <Link to="/" className="logo">
          HomeSense
        </Link>

        <Link to="/login" className="btn-secondary">
          Login
        </Link>
      </nav>

      <div className="center-area">
        <div className="auth-card">
          <h2>Create an Account</h2>
          <p className="auth-subtitle">Join HomeSense and balance your home.</p>

          {/* Error Message */}
          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="input-group">
              <label>Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Jane Doe"
              />
            </div>

            <div className="input-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="jane@example.com"
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>

            <div className="input-group">
              <label>Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className="btn-primary" disabled={isLoading}>
              {isLoading ? "Registering..." : "Register"}
            </button>
          </form>

          <p className="auth-footer">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
