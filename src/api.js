const API_BASE = "/api";

async function request(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        "Content-Type": "application/json",
      },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        error: data?.error || `Request failed (${res.status})`,
      };
    }
    return data;
  } catch (err) {
    console.warn(`[Backend API] Server not reachable at ${endpoint}.`, err.message);
    return {
      success: false,
      offline: true,
      error: "Database server is currently offline.",
    };
  }
}

export const api = {
  async health() {
    return request("/health");
  },

  async register(userData) {
    return request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  },

  async login(credentials) {
    return request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  },

  async guestLogin() {
    return request("/auth/guest", {
      method: "POST",
    });
  },

  async getUser(userId) {
    if (!userId) return { success: false, status: 400 };
    return request(`/user?id=${encodeURIComponent(userId)}`);
  },

  async updateProfile(userData) {
    return request("/user/profile", {
      method: "PUT",
      body: JSON.stringify(userData),
    });
  },

  async getSessions(userId) {
    if (!userId) return { success: true, sessions: [] };
    return request(`/sessions?userId=${encodeURIComponent(userId)}`);
  },

  async saveSession(session, userId) {
    if (!userId) return { success: false, error: "User not signed in" };
    return request("/sessions", {
      method: "POST",
      body: JSON.stringify({ session, userId }),
    });
  },

  async clearSessions(userId) {
    if (!userId) return { success: false };
    return request(`/sessions?userId=${encodeURIComponent(userId)}`, {
      method: "DELETE",
    });
  },

  async getMilestones(userId) {
    if (!userId) return { success: true, milestones: [] };
    return request(`/milestones?userId=${encodeURIComponent(userId)}`);
  },

  async toggleMilestone(userId, milestoneId) {
    if (!userId || !milestoneId) return { success: false };
    return request("/milestones/toggle", {
      method: "POST",
      body: JSON.stringify({ userId, milestoneId }),
    });
  },
};
