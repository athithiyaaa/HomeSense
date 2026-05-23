const API_URL = "http://localhost:5000/api/tasks";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const taskService = {
  // Get all tasks with standard filters
  getTasks: async (filters = {}) => {
    const queryParams = new URLSearchParams();
    if (filters.status && filters.status !== "all")
      queryParams.append("status", filters.status);
    if (filters.priority && filters.priority !== "all")
      queryParams.append("priority", filters.priority);
    if (filters.assignedTo && filters.assignedTo !== "all")
      queryParams.append("assignedTo", filters.assignedTo);

    const queryString = queryParams.toString()
      ? `?${queryParams.toString()}`
      : "";

    const response = await fetch(`${API_URL}${queryString}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch tasks");
    return data;
  },

  // Get tasks strictly by date range for the calendar
  getCalendarTasks: async (startDate, endDate) => {
    const queryParams = new URLSearchParams({
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    });

    const response = await fetch(
      `${API_URL}/calendar?${queryParams.toString()}`,
      {
        method: "GET",
        headers: getAuthHeaders(),
      },
    );

    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to fetch calendar tasks");
    return data;
  },

  // NEW: Detect scheduling conflicts
  getTaskConflicts: async () => {
    const response = await fetch(`${API_URL}/conflicts`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to fetch task conflicts");
    return data;
  },

  // Create a new task
  createTask: async (taskData) => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(taskData),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to create task");
    return data;
  },

  // Update a task (used for edits OR marking complete)
  updateTask: async (id, taskData) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(taskData),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to update task");
    return data;
  },

  // Delete a task
  deleteTask: async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to delete task");
    return data;
  },
};
