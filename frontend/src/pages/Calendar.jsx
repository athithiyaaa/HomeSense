import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import TaskCalendar from "../components/TaskCalendar";
import { taskService } from "../services/taskService"; // 1. Import the service
import "./Calendar.css";

const Calendar = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(""); // 2. Add error trap

  // State for calendar navigation
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState("month"); // 'month' or 'day'

  // State for the Task Detail Modal
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      setIsLoading(true);
      setErrorMsg("");

      try {
        let startDate, endDate;

        // Calculate the date range based on the current view
        if (view === "month") {
          // Get the 1st day of the current month and the last minute of the last day
          startDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            1,
          );
          endDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + 1,
            0,
            23,
            59,
            59,
          );
        } else {
          // Get the very beginning and very end of the selected day
          startDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            currentDate.getDate(),
          );
          endDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            currentDate.getDate(),
            23,
            59,
            59,
          );
        }

        // 3. Call the backend!
        const dbTasks = await taskService.getCalendarTasks(startDate, endDate);

        // 4. Map MongoDB fields to match your frontend components
        const formattedTasks = dbTasks.map((task) => ({
          ...task,
          id: task._id, // Map _id to id for React keys
          dueDate: task.scheduledTime || task.createdAt, // Map scheduledTime to dueDate
          assignedTo: task.assignedTo ? task.assignedTo.name : "Unassigned", // Extract name string
        }));

        setTasks(formattedTasks);
      } catch (error) {
        console.error("Failed to fetch calendar tasks:", error);
        setErrorMsg(error.message || "Failed to load schedule.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchTasks();
  }, [currentDate, view]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  // --- Navigation Handlers ---
  const handlePrev = () => {
    const newDate = new Date(currentDate);
    if (view === "month") newDate.setMonth(newDate.getMonth() - 1);
    else newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (view === "month") newDate.setMonth(newDate.getMonth() + 1);
    else newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  const handleToday = () => setCurrentDate(new Date());

  // --- Task Click Handler (Opens Modal) ---
  const handleTaskClick = (task) => {
    setSelectedTask(task);
  };

  const closeModal = () => {
    setSelectedTask(null);
  };

  // Filter tasks for the "Day" view
  const getTasksForDay = (dateStr) => {
    const targetDate = new Date(dateStr).toDateString();
    return tasks.filter(
      (t) => new Date(t.dueDate).toDateString() === targetDate,
    );
  };

  // Format the header title based on view
  const headerTitle =
    view === "month"
      ? currentDate.toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        })
      : currentDate.toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        });

  return (
    <div className="calendar-page">
      {/* Top Navigation */}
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

      <main className="calendar-container">
        <header className="calendar-header">
          <div className="header-titles">
            <h2>Household Calendar</h2>
            <p>Schedule, coordinate, and view upcoming tasks.</p>
          </div>

          <div className="calendar-controls">
            <div className="view-toggles">
              <button
                className={`toggle-btn ${view === "month" ? "active" : ""}`}
                onClick={() => setView("month")}
              >
                Month
              </button>
              <button
                className={`toggle-btn ${view === "day" ? "active" : ""}`}
                onClick={() => setView("day")}
              >
                Day
              </button>
            </div>

            <div className="date-nav">
              <button className="nav-arrow" onClick={handlePrev}>
                {"<"}
              </button>
              <button className="nav-today" onClick={handleToday}>
                Today
              </button>
              <button className="nav-arrow" onClick={handleNext}>
                {">"}
              </button>
            </div>
          </div>
        </header>

        {/* --- ERROR TRAP --- */}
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

        {isLoading ? (
          <div
            className="loading-state"
            style={{ padding: "50px", textAlign: "center" }}
          >
            Loading schedule...
          </div>
        ) : (
          <div className="calendar-content">
            {/* Dynamic Header for Current Month/Day */}
            <h3 className="view-title">{headerTitle}</h3>

            {view === "month" && (
              /* --- OUR NEW REUSABLE COMPONENT --- */
              <TaskCalendar
                currentDate={currentDate}
                tasks={tasks}
                onTaskClick={handleTaskClick}
              />
            )}

            {view === "day" && (
              <div className="day-view-tasks">
                {getTasksForDay(currentDate).length === 0 ? (
                  <p className="empty-state">
                    No tasks scheduled for this day. Enjoy your free time!
                  </p>
                ) : (
                  getTasksForDay(currentDate).map((task) => (
                    <div
                      key={task.id}
                      className={`detailed-task-row ${task.status}`}
                    >
                      <div className="task-row-main">
                        <h4>{task.title}</h4>
                        <span className={`priority-badge ${task.priority}`}>
                          {task.priority}
                        </span>
                      </div>
                      <div className="task-row-meta">
                        <span>
                          Assigned to: <strong>{task.assignedTo}</strong>
                        </span>
                        <span>
                          Status:{" "}
                          <strong style={{ textTransform: "capitalize" }}>
                            {task.status}
                          </strong>
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* --- TASK DETAILS MODAL --- */}
      {selectedTask && (
        <div className="task-modal-overlay" onClick={closeModal}>
          <div className="task-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selectedTask.title}</h3>
              <button className="close-btn" onClick={closeModal}>
                &times;
              </button>
            </div>

            <div className="modal-body">
              <p className="modal-desc">
                {selectedTask.description || "No description provided."}
              </p>

              <div className="modal-details">
                <div className="detail-group">
                  <span className="detail-label">Assigned To:</span>
                  <span className="detail-value">
                    {selectedTask.assignedTo}
                  </span>
                </div>
                <div className="detail-group">
                  <span className="detail-label">Status:</span>
                  <span
                    className={`detail-value status-${selectedTask.status}`}
                  >
                    {selectedTask.status}
                  </span>
                </div>
                <div className="detail-group">
                  <span className="detail-label">Priority:</span>
                  <span className={`priority-badge ${selectedTask.priority}`}>
                    {selectedTask.priority}
                  </span>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <Link
                to="/tasks"
                className="btn-primary"
                style={{ textDecoration: "none" }}
              >
                Go to Tasks Page
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
