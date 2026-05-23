const API_URL = "http://localhost:5000/api/gamification"; // MUST have the http://localhost:5000 part!

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const gamificationService = {
  getLeaderboard: async () => {
    const response = await fetch(`${API_URL}/leaderboard`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    // If the backend sends an error, catch it before it tries to parse HTML
    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(
        errorData?.message || `Backend returned status: ${response.status}`,
      );
    }

    return await response.json();
  },
};
