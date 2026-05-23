import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { homeService } from "../services/homeService";
import { taskService } from "../services/taskService";
import { aiService } from "../services/aiService"; // 1. IMPORT AI SERVICE
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // REAL DATA STATES
  const [memberCount, setMemberCount] = useState(1);
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [dashboardInsights, setDashboardInsights] = useState([]); // 2. STATE FOR REAL INSIGHTS

  // FETCH REAL DATA ON LOAD
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch Home, Tasks, AND AI Insights simultaneously!
        const [home, dbTasks, aiData] = await Promise.all([
          homeService.getMyHome(),
          taskService.getTasks(),
          aiService.getRecommendations().catch(() => null), // Catch safely so the dashboard doesn't break if AI fails
        ]);

        setMemberCount(home.members.length);
        setTasks(dbTasks);

        // 3. COMPILE A SUMMARY LIST FOR THE DASHBOARD
        if (aiData) {
          const insightsList = [];

          // Grab the top priority alert
          if (aiData.priorityAlerts?.length > 0) {
            insightsList.push(aiData.priorityAlerts[0]);
          }
          // Check for workload imbalance
          if (aiData.workloadInsights?.isImbalanced) {
            insightsList.push(
              `⚖️ Workload Alert: ${aiData.workloadInsights.details[0].name} is handling over 60% of tasks.`,
            );
          }
          // Grab the top recurring suggestion
          if (aiData.recurringSuggestions?.length > 0) {
            const topRec = aiData.recurringSuggestions[0];
            insightsList.push(
              `🔄 Automation: Suggest making "${topRec.title}" a ${topRec.pattern} task.`,
            );
          }
          // Fallback if everything is perfect
          if (insightsList.length === 0) {
            insightsList.push(
              "✨ Your household is perfectly balanced right now!",
            );
          }

          setDashboardInsights(insightsList);
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      }
    };
    fetchDashboardData();
  }, []);

  // DYNAMIC STATS
  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    completed: tasks.filter((t) => t.status === "completed").length,
    members: memberCount,
  };

  // REAL BACKEND HANDLERS
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle) return;

    try {
      // Send to backend (Let the Backend AI figure out Priority/Location!)
      const createdTask = await taskService.createTask({
        title: newTaskTitle,
        priority: "auto",
      });

      // Add to UI immediately
      setTasks([createdTask, ...tasks]);
      setNewTaskTitle("");
    } catch (err) {
      console.error("Failed to quick-add task:", err);
    }
  };

  const toggleTaskComplete = async (taskId, currentStatus) => {
    const newStatus = currentStatus === "pending" ? "completed" : "pending";
    try {
      // Optimistic UI update (feels instantly responsive)
      setTasks(
        tasks.map((task) =>
          task._id === taskId ? { ...task, status: newStatus } : task,
        ),
      );
      // Update in database
      await taskService.updateTask(taskId, { status: newStatus });
    } catch (err) {
      console.error("Failed to update task status:", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // Navigation Helpers
  const goToTasks = () => navigate("/tasks");
  const goToMembers = () => navigate("/members");
  const goToProfile = () => navigate("/profile");
  const goToInsights = () => navigate("/insights");
  const goToGamification = () => navigate("/gamification");
  const goToAnalytics = () => navigate("/analytics");
  const goToCalendar = () => navigate("/calendar");
  const goToConflicts = () => navigate("/conflicts");
  const goToSnapTask = () => navigate("/snap-task");

  // Handle clicking outside the profile dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="dashboard-page">
      {/* NAVBAR */}
      <nav className="top-nav">
        <Link to="/" className="logo" style={{ textDecoration: "none" }}>
          HomeSense
        </Link>
        <div className="nav-links">
          <button onClick={goToTasks}>Tasks</button>
          <button onClick={goToInsights}>Insights</button>

          <div className="profile-wrapper" ref={dropdownRef}>
            <div
              className="profile-icon"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              👤
            </div>
            <div className={`dropdown ${dropdownOpen ? "show" : ""}`}>
              <button onClick={goToProfile}>Profile</button>
              <button onClick={goToMembers}>Members</button>
              <button onClick={goToGamification}>Karma & Rewards</button>
              <button onClick={goToAnalytics}>Analytics</button>
              <button onClick={goToCalendar}>Calendar</button>
              <button onClick={goToConflicts}>Conflicts</button>
              <button onClick={goToSnapTask}>Snap & Task</button>
              <button onClick={handleLogout}>Logout</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="dashboard-container">
        <header className="dashboard-header">
          <h2>Household Dashboard</h2>
          <p>Welcome back! Here's what's happening today.</p>
        </header>

        {/* STATS */}
        <section className="stats-grid">
          <div className="stat-card clickable" onClick={goToTasks}>
            <h3>{stats.total}</h3>
            <p>Total Tasks</p>
          </div>
          <div className="stat-card">
            <h3>{stats.pending}</h3>
            <p>Pending</p>
          </div>
          <div className="stat-card">
            <h3>{stats.completed}</h3>
            <p>Completed</p>
          </div>
          <div className="stat-card clickable" onClick={goToMembers}>
            <h3>{stats.members}</h3>
            <p>Members</p>
          </div>
        </section>

        <div className="dashboard-content-grid">
          <div>
            <div className="quick-add-card">
              <h3>Quick Add Task</h3>
              <form onSubmit={handleAddTask} className="quick-add-form">
                <input
                  type="text"
                  placeholder="Add a task..."
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                />
                <button type="submit" className="btn-primary">
                  Add
                </button>
              </form>
            </div>

            <div className="task-list-card">
              <h3>Recent Tasks</h3>
              <div className="task-list">
                {tasks.length === 0 ? (
                  <p
                    style={{
                      color: "#818d92",
                      fontStyle: "italic",
                      padding: "10px",
                    }}
                  >
                    No tasks yet. Add one above!
                  </p>
                ) : (
                  tasks.slice(0, 5).map((task) => (
                    <div key={task._id} className={`task-item ${task.status}`}>
                      <div className="task-info">
                        <input
                          type="checkbox"
                          checked={task.status === "completed"}
                          onChange={() =>
                            toggleTaskComplete(task._id, task.status)
                          }
                        />
                        <span className="task-title">{task.title}</span>
                      </div>
                      <span className={`priority-badge ${task.priority}`}>
                        {task.priority}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div
            className="ai-card"
            style={{ cursor: "pointer" }}
            onClick={goToInsights}
          >
            <h3>🤖 AI Insights Snapshot</h3>
            <ul className="insight-list">
              {dashboardInsights.length === 0 ? (
                <li className="insight-item" style={{ color: "#818d92" }}>
                  Loading insights...
                </li>
              ) : (
                dashboardInsights.map((insight, i) => (
                  <li key={i} className="insight-item">
                    {insight}
                  </li>
                ))
              )}
            </ul>
            <div
              style={{
                marginTop: "15px",
                fontSize: "0.85rem",
                color: "#1976d2",
                fontWeight: "bold",
                textAlign: "right",
              }}
            >
              View full analysis →
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
