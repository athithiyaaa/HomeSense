const API_URL = "/api/tasks";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const calendarService = {
  /**
   * Fetch tasks within a specific date range
   * GET /api/tasks?startDate={}&endDate={}
   * @param {string} startDate - ISO date string
   * @param {string} endDate - ISO date string
   */
  getTasksByDateRange: async (startDate, endDate) => {
    try {
      // Construct the query string dynamically
      const queryParams = new URLSearchParams();
      if (startDate) queryParams.append("startDate", startDate);
      if (endDate) queryParams.append("endDate", endDate);

      const response = await fetch(`${API_URL}?${queryParams.toString()}`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error("Failed to fetch calendar tasks");
      return await response.json();
    } catch (error) {
      console.error("Calendar Service Error (Tasks):", error);
      throw error;
    }
  },

  /**
   * Fetch detected scheduling, resource, or location conflicts
   * GET /api/tasks/conflicts
   */
  getConflicts: async () => {
    try {
      const response = await fetch(`${API_URL}/conflicts`, {
        method: "GET",
        headers: getAuthHeaders(),
      });

      if (!response.ok) throw new Error("Failed to fetch scheduling conflicts");
      return await response.json();
    } catch (error) {
      console.error("Calendar Service Error (Conflicts):", error);
      throw error;
    }
  },
};
