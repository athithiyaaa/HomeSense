import { Link } from "react-router-dom";
import "./LandingPage.css";

const LandingPage = () => {
  return (
    <div className="landing-wrapper">
      {/* Top Navigation */}
      <nav className="top-nav">
        <div className="logo">HomeSense</div>
        <div className="nav-buttons">
          <Link to="/login" className="btn btn-secondary">
            Login
          </Link>
          <Link to="/register" className="btn btn-primary">
            Register
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="landing-container">
        {/* Hero Section */}
        <section className="hero-section">
          <h1 className="app-title">AI-Assisted Household Coordination</h1>
          <p className="tagline">
            Bring clarity, balance, and automation to your shared living space.
          </p>
        </section>

        {/* Problem + Features Combined for Better Fit */}
        <section className="content-grid">
          <div className="problem-card">
            <h2>End the Household Mental Load</h2>
            <p>
              In most homes, responsibilities are informal, tasks are forgotten,
              and one person carries the mental load. HomeSense creates
              visibility and structure so everyone contributes fairly.
            </p>
          </div>

          <div className="feature-cards">
            <div className="card">
              <h3>Shared Workspaces</h3>
              <p>Coordinate responsibilities transparently among members.</p>
            </div>

            <div className="card">
              <h3>AI Automation</h3>
              <p>
                Smart task prioritization and recurring schedule suggestions.
              </p>
            </div>

            <div className="card">
              <h3>Fair Distribution</h3>
              <p>Data-driven insights to ensure balanced workload.</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
