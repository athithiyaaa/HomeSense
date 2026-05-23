const API_URL = "http://localhost:5000/api/ai";

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const aiService = {
  getRecommendations: async () => {
    const response = await fetch(`${API_URL}/recommendations`, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      throw new Error(
        errorData?.message || "Failed to fetch AI recommendations",
      );
    }

    return await response.json();
  },
};
