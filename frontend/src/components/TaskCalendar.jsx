import React from "react";
import "./TaskCalendar.css";

const TaskCalendar = ({
  currentDate = new Date(),
  tasks = [],
  onTaskClick,
}) => {
  // 1. Date Math Setup
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get total days in the current month, and what day of the week the 1st lands on
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Generate blank cells for the days before the 1st of the month
  const blanks = Array(firstDayOfMonth).fill(null);

  // Generate an array representing the actual days of the month [1, 2, 3... 31]
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // 2. Helper Functions
  const getTasksForDay = (day) => {
    const dateStr = new Date(year, month, day).toDateString();
    return tasks.filter((t) => new Date(t.dueDate).toDateString() === dateStr);
  };

  const isToday = (day) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  return (
    <div className="task-calendar-wrapper">
      {/* Days of the Week Header */}
      <div className="calendar-header-row">
        {daysOfWeek.map((day) => (
          <div key={day} className="day-name">
            {day}
          </div>
        ))}
      </div>

      {/* The Calendar Grid */}
      <div className="calendar-grid">
        {/* Render blank cells to align the 1st day correctly */}
        {blanks.map((_, i) => (
          <div key={`blank-${i}`} className="calendar-cell empty"></div>
        ))}

        {/* Render actual days and their tasks */}
        {days.map((day) => {
          const dayTasks = getTasksForDay(day);

          return (
            <div
              key={day}
              className={`calendar-cell ${isToday(day) ? "today" : ""}`}
            >
              <div className="cell-date-header">
                <span className="date-number">{day}</span>
              </div>

              <div className="cell-tasks-container">
                {dayTasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => onTaskClick && onTaskClick(task)}
                    className={`cell-task-pill ${task.priority} ${task.status === "completed" ? "completed" : ""}`}
                    title={task.title} // Shows full name on hover if truncated
                  >
                    {task.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TaskCalendar;
