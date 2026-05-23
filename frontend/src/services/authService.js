const API_URL = "http://localhost:5000/api/auth";

export const authService = {
  // Login User
  login: async (email, password) => {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    // fetch doesn't throw errors on 401/400 automatically, so we must trigger it
    if (!response.ok) {
      throw new Error(data.message || "Failed to login");
    }

    return data;
  },

  // Register User
  register: async (name, email, password) => {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to register");
    }

    return data;
  },
};
