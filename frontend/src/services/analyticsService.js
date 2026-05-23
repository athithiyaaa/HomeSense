const API_URL = "http://localhost:5000/api/analytics";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const analyticsService = {
  getSummary: async (timeframe = "weekly") => {
    const response = await fetch(`${API_URL}/summary?timeframe=${timeframe}`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(errorData?.message || "Failed to fetch analytics");
    }

    return await response.json();
  },
};
