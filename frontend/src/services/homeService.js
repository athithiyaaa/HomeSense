const API_URL = "http://localhost:5000/api/homes";

// Helper to get the token from local storage
const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token")}`,
});

export const homeService = {
  // Create a new home
  createHome: async (name) => {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ name }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to create home");
    return data;
  },

  // Join an existing home
  joinHome: async (inviteCode) => {
    const response = await fetch(`${API_URL}/join`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify({ inviteCode }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to join home");
    return data;
  },

  // Get current user's home details
  getMyHome: async () => {
    const response = await fetch(API_URL, {
      method: "GET",
      headers: getAuthHeaders(),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Failed to fetch home");
    return data;
  },
};
