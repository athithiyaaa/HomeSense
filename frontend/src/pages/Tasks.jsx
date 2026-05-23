import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { homeService } from "../services/homeService";
import { taskService } from "../services/taskService";
import "./Tasks.css";

const Tasks = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Listen for incoming AI Automations from the Insights page
  useEffect(() => {
    if (location.state?.autoFillTitle) {
      setNewTask((prev) => ({ ...prev, title: location.state.autoFillTitle }));

      // Clean up the router state so it doesn't get stuck there forever
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // REAL DATA STATES
  const [members, setMembers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Form & Filter States - ADDED NEW FIELDS HERE
  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    assignedTo: "unassigned",
    priority: "auto",
    location: "",
    effortLevel: "medium",
    scheduledTime: "",
    recurrencePattern: "none",
  });

  const [filters, setFilters] = useState({
    status: "all",
    priority: "all",
    assignedTo: "all",
  });

  const [aiAlert, setAiAlert] = useState("");

  // FETCH REAL DATA ON LOAD
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [homeData, tasksData] = await Promise.all([
          homeService.getMyHome(),
          taskService.getTasks(),
        ]);
        setMembers(homeData.members);
        setTasks(tasksData);
      } catch (error) {
        console.error("Failed to load tasks data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // 🧠 UPGRADED MINI AI: Now detects Priority, Location, and Effort!
  const detectTaskDetails = (text) => {
    const lowerText = text.toLowerCase();
    let priority = "low";
    let location = "General";
    let effortLevel = "medium";

    // 1. Guess Priority
    if (
      lowerText.includes("bill") ||
      lowerText.includes("urgent") ||
      lowerText.includes("emergency")
    )
      priority = "high";
    else if (
      lowerText.includes("clean") ||
      lowerText.includes("groceries") ||
      lowerText.includes("organize")
    )
      priority = "medium";

    // 2. Guess Location
    if (
      lowerText.includes("kitchen") ||
      lowerText.includes("oven") ||
      lowerText.includes("dishes") ||
      lowerText.includes("fridge")
    )
      location = "Kitchen";
    else if (
      lowerText.includes("bathroom") ||
      lowerText.includes("toilet") ||
      lowerText.includes("shower")
    )
      location = "Bathroom";
    else if (
      lowerText.includes("yard") ||
      lowerText.includes("mow") ||
      lowerText.includes("driveway") ||
      lowerText.includes("car")
    )
      location = "Outside";
    else if (lowerText.includes("living room") || lowerText.includes("tv"))
      location = "Living Room";
    else if (lowerText.includes("laundry") || lowerText.includes("clothes"))
      location = "Laundry Room";

    // 3. Guess Effort Level
    if (
      lowerText.includes("deep clean") ||
      lowerText.includes("mow") ||
      lowerText.includes("build") ||
      lowerText.includes("wash")
    )
      effortLevel = "high";
    else if (
      lowerText.includes("wipe") ||
      lowerText.includes("trash") ||
      lowerText.includes("quick")
    )
      effortLevel = "low";

    return { priority, location, effortLevel };
  };

  const checkRecurringPattern = (title) => {
    const lowerTitle = title.toLowerCase();
    if (lowerTitle.includes("trash") || lowerTitle.includes("groceries")) {
      setAiAlert(
        `✨ AI Suggestion: You frequently add "${title}". Would you like to make this a recurring weekly task?`,
      );
      setTimeout(() => setAiAlert(""), 6000);
    }
  };

  // REAL BACKEND HANDLERS
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTask.title) return;

    let finalPriority = newTask.priority;
    let finalLocation = newTask.location || "General";
    let finalEffort = newTask.effortLevel;
    let isAiSuggested = false;

    // If the user left priority as "auto", let the AI fill in the blanks!
    if (finalPriority === "auto") {
      const aiGuesses = detectTaskDetails(
        newTask.title + " " + newTask.description,
      );
      finalPriority = aiGuesses.priority;

      // Only override location/effort if the user left them blank/default
      if (!newTask.location) finalLocation = aiGuesses.location;
      if (newTask.effortLevel === "medium") finalEffort = aiGuesses.effortLevel; // Assume user didn't touch it

      isAiSuggested = true;
    }

    // Format data for backend
    const taskDataToSubmit = {
      title: newTask.title,
      description: newTask.description,
      priority: finalPriority,
      location: finalLocation,
      effortLevel: finalEffort,
      recurrencePattern: newTask.recurrencePattern, // Added this field!
      aiSuggested: isAiSuggested,
    };

    if (newTask.scheduledTime) {
      taskDataToSubmit.scheduledTime = new Date(
        newTask.scheduledTime,
      ).toISOString();
    }

    if (newTask.assignedTo !== "unassigned") {
      taskDataToSubmit.assignedTo = newTask.assignedTo;
    }

    try {
      await taskService.createTask(taskDataToSubmit);

      const freshTasks = await taskService.getTasks();
      setTasks(freshTasks);

      checkRecurringPattern(newTask.title);

      // Reset form
      setNewTask({
        title: "",
        description: "",
        assignedTo: "unassigned",
        priority: "auto",
        location: "",
        effortLevel: "medium",
        scheduledTime: "",
        recurrencePattern: "none", // Reset recurrence!
      });
    } catch (error) {
      console.error("Failed to create task", error);
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "pending" ? "completed" : "pending";
    try {
      setTasks(
        tasks.map((t) => (t._id === id ? { ...t, status: newStatus } : t)),
      );
      await taskService.updateTask(id, { status: newStatus });
    } catch (error) {
      console.error("Failed to update status", error);
      const freshTasks = await taskService.getTasks();
      setTasks(freshTasks);
    }
  };

  const deleteTask = async (id) => {
    try {
      setTasks(tasks.filter((t) => t._id !== id));
      await taskService.deleteTask(id);
    } catch (error) {
      console.error("Failed to delete task", error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // APPLY LOCAL FILTERS
  const filteredTasks = tasks.filter((task) => {
    if (filters.status !== "all" && task.status !== filters.status)
      return false;
    if (filters.priority !== "all" && task.priority !== filters.priority)
      return false;
    if (filters.assignedTo !== "all") {
      if (filters.assignedTo === "unassigned" && task.assignedTo) return false;
      if (
        filters.assignedTo !== "unassigned" &&
        (!task.assignedTo || task.assignedTo._id !== filters.assignedTo)
      )
        return false;
    }
    return true;
  });

  const getMemberName = (assignedToObject) => {
    return assignedToObject ? assignedToObject.name : "Anyone";
  };

  // Helper to format the displayed date nicely
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading)
    return (
      <div style={{ textAlign: "center", padding: "50px" }}>
        Loading tasks...
      </div>
    );

  return (
    <div className="tasks-page">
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

      {aiAlert && <div className="ai-banner">{aiAlert}</div>}

      <main className="tasks-container">
        <aside className="tasks-sidebar">
          {/* Create Task Form */}
          <div className="control-card">
            <h3>Create New Task</h3>
            <form onSubmit={handleCreateTask} className="task-form">
              <input
                type="text"
                placeholder="Task Title (e.g., Deep clean the oven)"
                value={newTask.title}
                onChange={(e) =>
                  setNewTask({ ...newTask, title: e.target.value })
                }
                required
              />
              <textarea
                placeholder="Description (optional)"
                value={newTask.description}
                onChange={(e) =>
                  setNewTask({ ...newTask, description: e.target.value })
                }
                rows="2"
              />

              {/* NEW SCHEDULING FIELDS */}
              <div className="form-row">
                <input
                  type="datetime-local"
                  title="Schedule Time"
                  value={newTask.scheduledTime}
                  onChange={(e) =>
                    setNewTask({ ...newTask, scheduledTime: e.target.value })
                  }
                />
                <input
                  type="text"
                  placeholder="Location (optional)"
                  value={newTask.location}
                  onChange={(e) =>
                    setNewTask({ ...newTask, location: e.target.value })
                  }
                />
              </div>

              <div className="form-row">
                <select
                  value={newTask.assignedTo}
                  onChange={(e) =>
                    setNewTask({ ...newTask, assignedTo: e.target.value })
                  }
                >
                  <option value="unassigned">Assign: Anyone</option>
                  {members.map((m) => (
                    <option key={m._id} value={m._id}>
                      Assign: {m.name}
                    </option>
                  ))}
                </select>

                <select
                  value={newTask.effortLevel}
                  onChange={(e) =>
                    setNewTask({ ...newTask, effortLevel: e.target.value })
                  }
                >
                  <option value="low">Low Effort</option>
                  <option value="medium">Medium Effort</option>
                  <option value="high">High Effort</option>
                </select>
              </div>

              <div className="form-row" style={{ marginTop: "10px" }}>
                <select
                  value={newTask.recurrencePattern}
                  onChange={(e) =>
                    setNewTask({
                      ...newTask,
                      recurrencePattern: e.target.value,
                    })
                  }
                  style={{ width: "48%" }}
                >
                  <option value="none">Does not repeat</option>
                  <option value="daily">Repeats Daily</option>
                  <option value="weekly">Repeats Weekly</option>
                  <option value="bi-weekly">Repeats Bi-weekly</option>
                  <option value="monthly">Repeats Monthly</option>
                </select>

                <select
                  value={newTask.priority}
                  onChange={(e) =>
                    setNewTask({ ...newTask, priority: e.target.value })
                  }
                  style={{ width: "48%" }}
                >
                  <option value="auto">✨ AI Auto-Detect</option>
                  <option value="low">Low Priority</option>
                  <option value="medium">Medium Priority</option>
                  <option value="high">High Priority</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{ marginTop: "15px" }}
              >
                Add Task
              </button>
            </form>
          </div>

          {/* Filters */}
          <div className="control-card">
            <h3>Filter Tasks</h3>
            <div className="filter-group">
              <label>Status</label>
              <select
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
              >
                <option value="all">All</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>

              <label>Priority</label>
              <select
                onChange={(e) =>
                  setFilters({ ...filters, priority: e.target.value })
                }
              >
                <option value="all">All</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              <label>Member</label>
              <select
                onChange={(e) =>
                  setFilters({ ...filters, assignedTo: e.target.value })
                }
              >
                <option value="all">Everyone</option>
                <option value="unassigned">Unassigned</option>
                {members.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </aside>

        {/* Task List */}
        <section className="tasks-list-section">
          <div className="tasks-header">
            <h2>Household Tasks</h2>
            <span className="task-count">
              {filteredTasks.length} tasks found
            </span>
          </div>

          <div className="task-cards-container">
            {filteredTasks.length === 0 ? (
              <p className="no-tasks">No tasks match your filters.</p>
            ) : (
              filteredTasks.map((task) => (
                <div key={task._id} className={`full-task-card ${task.status}`}>
                  <div className="card-top">
                    <div className="title-area">
                      <input
                        type="checkbox"
                        checked={task.status === "completed"}
                        onChange={() => toggleStatus(task._id, task.status)}
                      />
                      <h4>{task.title}</h4>
                      {task.aiSuggested && (
                        <span
                          className="ai-badge"
                          title="Priority/Location set by AI"
                        >
                          ✨ AI
                        </span>
                      )}
                    </div>
                    <div className="action-buttons">
                      <button
                        className="delete-btn"
                        onClick={() => deleteTask(task._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  {task.description && (
                    <p className="task-desc">{task.description}</p>
                  )}

                  {/* DISPLAY LOCATION AND TIME IF THEY EXIST */}
                  {(task.location || task.scheduledTime) && (
                    <div
                      style={{
                        display: "flex",
                        gap: "15px",
                        fontSize: "0.85rem",
                        color: "#818d92",
                        marginBottom: "10px",
                        paddingLeft: "30px",
                      }}
                    >
                      {task.location && <span>📍 {task.location}</span>}
                      {task.scheduledTime && (
                        <span>🕒 {formatDate(task.scheduledTime)}</span>
                      )}
                    </div>
                  )}

                  <div className="card-bottom">
                    <span className="assignee-badge">
                      👤 {getMemberName(task.assignedTo)}
                    </span>
                    <span className={`priority-badge ${task.priority}`}>
                      {task.priority}
                    </span>

                    {/* NEW RECURRENCE BADGE */}
                    {task.recurrencePattern &&
                      task.recurrencePattern !== "none" && (
                        <span
                          className="priority-badge"
                          style={{
                            backgroundColor: "#e3f2fd",
                            color: "#1976d2",
                            marginLeft: "10px",
                          }}
                        >
                          🔁 {task.recurrencePattern}
                        </span>
                      )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Tasks;
