import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import AIInsightCard from "../components/AIInsightCard";
import SuggestionList from "../components/SuggestionList";
import { aiService } from "../services/aiService";
import { taskService } from "../services/taskService"; // IMPORT TASK SERVICE
import "./Insights.css";

const Insights = () => {
  const navigate = useNavigate();
  const [recommendations, setRecommendations] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setErrorMsg("");
        setIsLoading(true);
        const data = await aiService.getRecommendations();
        setRecommendations(data);
      } catch (error) {
        console.error("Failed to fetch AI recommendations:", error);
        setErrorMsg(error.message || "Failed to load AI Insights.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchRecommendations();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const handleAction = async (actionType, id, payload) => {
    if (actionType === "view_tasks") navigate("/tasks");

    // THE NEW INSTANT AUTOMATION!
    if (actionType === "automate") {
      try {
        await taskService.createTask({
          title: payload.title,
          priority: "auto",
          recurrencePattern: payload.pattern,
        });

        alert(
          `✅ Success! "${payload.title}" is now an automated ${payload.pattern} task.`,
        );

        // Remove it from the UI so they don't click it twice
        setRecommendations((prev) => ({
          ...prev,
          recurringSuggestions: prev.recurringSuggestions.filter(
            (s) => s.title !== payload.title,
          ),
        }));
      } catch (err) {
        console.error(err);
        alert("Failed to automate task.");
      }
    }
  };

  const formattedAlerts =
    recommendations?.priorityAlerts.map((alertText, index) => ({
      id: `p-${index}`,
      title: "System Alert",
      description: alertText,
      actions: [
        {
          label: "View Tasks",
          variant: "primary",
          onClick: () => handleAction("view_tasks", `p-${index}`),
        },
      ],
    })) || [];

  const formattedWorkload =
    recommendations?.workloadInsights.details.map((member, index) => {
      const isOverloaded = member.percentage > 60;
      return {
        id: `w-${index}`,
        title: member.name,
        badge: {
          text: isOverloaded ? "Overloaded" : "Balanced",
          variant: isOverloaded ? "danger" : "success",
        },
        description: `Handling ${member.percentage}% of completed household tasks (${member.count} total).`,
        actions: isOverloaded
          ? [
              {
                label: "Review Tasks",
                variant: "primary",
                onClick: () => handleAction("view_tasks", `w-${index}`),
              },
            ]
          : [],
      };
    }) || [];

  const formattedRecurring =
    recommendations?.recurringSuggestions.map((sugg, index) => ({
      id: `r-${index}`,
      title: sugg.title,
      description: `Pattern: ${sugg.pattern} (~${sugg.avgDaysBetween} days) | AI Confidence: ${sugg.confidence}`,
      actions: [
        {
          label: "Automate Task",
          variant: "primary",
          // PASS THE PAYLOAD!
          onClick: () =>
            handleAction("automate", `r-${index}`, {
              title: sugg.title,
              pattern: sugg.pattern,
            }),
        },
      ],
    })) || [];

  return (
    <div className="insights-page">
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

      <main className="insights-container">
        <header className="insights-header">
          <h2>AI Recommendations</h2>
          <p>Smart insights to keep your household balanced and on track.</p>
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

        {!isLoading && recommendations?.workloadInsights.isImbalanced && (
          <div
            style={{
              padding: "15px 20px",
              backgroundColor: "#fff3e0",
              color: "#e65100",
              borderRadius: "8px",
              marginBottom: "20px",
              borderLeft: "5px solid #ff9800",
              fontWeight: "bold",
            }}
          >
            {recommendations.workloadInsights.insight}
          </div>
        )}

        {isLoading ? (
          <div className="loading-state">Generating AI Insights...</div>
        ) : (
          <div className="insights-grid">
            <AIInsightCard
              title="⚠️ High Priority Alerts"
              count={formattedAlerts.length}
              variant="priority"
            >
              <SuggestionList
                items={formattedAlerts}
                emptyMessage="No priority alerts right now."
              />
            </AIInsightCard>

            <AIInsightCard
              title="⚖️ Workload Balance"
              count={formattedWorkload.length}
              variant="workload"
            >
              <SuggestionList
                items={formattedWorkload}
                emptyMessage="Not enough task data to calculate workload yet."
              />
            </AIInsightCard>

            <AIInsightCard
              title="🔁 Automation Suggestions"
              count={formattedRecurring.length}
              variant="recurring"
            >
              <SuggestionList
                items={formattedRecurring}
                emptyMessage="Complete more tasks for the AI to detect recurring patterns."
              />
            </AIInsightCard>
          </div>
        )}
      </main>
    </div>
  );
};

export default Insights;
