import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import StatsCard from "../components/StatsCard";
import ActivityChart from "../components/ActivityChart";
import { analyticsService } from "../services/analyticsService";
import "./Analytics.css";

const Analytics = () => {
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setErrorMsg("");

        // Fetch both Weekly and Monthly stats at the same time
        const [weeklyData, monthlyData] = await Promise.all([
          analyticsService.getSummary("weekly"),
          analyticsService.getSummary("monthly"),
        ]);

        setAnalyticsData({
          weekly: weeklyData,
          monthly: monthlyData,
          // Use the REAL chart data from the backend!
          weeklyActivity: weeklyData.activityChart,
        });
      } catch (error) {
        console.error("Analytics fetch error:", error);
        setErrorMsg(error.message || "Failed to load analytics.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  if (isLoading)
    return (
      <div
        className="loading-state"
        style={{ padding: "50px", textAlign: "center" }}
      >
        Loading Analytics...
      </div>
    );

  return (
    <div className="analytics-page">
      <nav className="top-nav">
        <Link
          to="/dashboard"
          className="logo"
          style={{ textDecoration: "none" }}
        >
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

      <main className="analytics-container">
        <header className="analytics-header">
          <h2>Productivity Analytics</h2>
          <p>
            Track your household's completion trends and identify bottlenecks.
          </p>
        </header>

        {errorMsg && (
          <div
            style={{
              padding: "15px",
              backgroundColor: "#ffebee",
              color: "#c0392b",
              borderRadius: "8px",
              marginBottom: "20px",
              textAlign: "center",
              fontWeight: "bold",
            }}
          >
            🚨 Backend Error: {errorMsg}
          </div>
        )}

        <section className="kpi-grid">
          <StatsCard
            label="Completed This Month"
            value={analyticsData.monthly.totalCompleted}
            subtext="Last 30 days"
          />
          <StatsCard
            label="Completed This Week"
            value={analyticsData.weekly.totalCompleted}
            subtext="Last 7 days"
            isTrend={true}
          />
          <StatsCard
            label="Avg Completion Time"
            value={`${analyticsData.monthly.avgCompletionHours} hrs`}
            subtext="From creation to finished"
            isTrend={true}
          />
          <StatsCard
            label="Most Active Member"
            value={analyticsData.monthly.mostActiveUser?.name || "N/A"}
            subtext={`${analyticsData.monthly.mostActiveUser?.tasksCompleted || 0} tasks this month`}
            isHighlight={true}
          />
        </section>

        <div className="analytics-content-grid">
          {/* Now rendering REAL database activity! */}
          <ActivityChart
            title="Weekly Activity Trend"
            subtitle="Tasks completed per day over the last 7 days."
            data={analyticsData.weeklyActivity}
          />

          <div className="analytics-card delayed-card">
            <h3>⚠️ Tasks That Took The Longest</h3>
            <div className="delayed-list">
              {analyticsData.monthly.mostDelayedTasks.length === 0 ? (
                <p
                  style={{
                    color: "#818d92",
                    fontStyle: "italic",
                    textAlign: "center",
                    padding: "10px",
                  }}
                >
                  No completed tasks yet!
                </p>
              ) : (
                analyticsData.monthly.mostDelayedTasks.map((task) => (
                  <div key={task._id} className="delayed-item">
                    <div className="delayed-info">
                      <h4 style={{ margin: "0 0 5px 0" }}>{task.title}</h4>
                    </div>
                    <div
                      className="overdue-badge"
                      style={{
                        backgroundColor: "#fff3cd",
                        color: "#856404",
                        padding: "4px 8px",
                        borderRadius: "4px",
                        fontSize: "0.85rem",
                        fontWeight: "bold",
                      }}
                    >
                      {task.hoursTaken} hrs to finish
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Analytics;
