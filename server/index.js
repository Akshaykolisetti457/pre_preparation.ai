import express from "express";
import cors from "cors";
import {
  getUserById,
  getUserByEmail,
  registerUser,
  authenticateUser,
  createGuestUser,
  updateUserProfile,
  getAllSessions,
  createSession,
  deleteAllSessions,
  getCompletedMilestones,
  toggleMilestoneInDb,
} from "./db.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

/* ─── Health Check ──────────────────────────────────────────────── */
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", db: "sqlite-connected", time: new Date().toISOString() });
});

/* ─── Auth & User Routes ────────────────────────────────────────── */
app.post("/api/auth/register", (req, res) => {
  try {
    const user = registerUser(req.body || {});
    res.status(201).json({ success: true, user });
  } catch (err) {
    const status = err.statusCode || 400;
    res.status(status).json({ error: err.message || "Failed to register account" });
  }
});

app.post("/api/auth/login", (req, res) => {
  try {
    const user = authenticateUser(req.body || {});
    res.json({ success: true, user });
  } catch (err) {
    const status = err.statusCode || 401;
    res.status(status).json({ error: err.message || "Invalid login credentials" });
  }
});

app.post("/api/auth/guest", (req, res) => {
  try {
    const user = createGuestUser();
    res.status(201).json({ success: true, user });
  } catch (err) {
    console.error("Guest session error:", err);
    res.status(500).json({ error: "Failed to start guest session" });
  }
});

app.get("/api/user", (req, res) => {
  try {
    const { id, email } = req.query;
    if (!id && !email) {
      return res.status(400).json({ error: "User id or email is required" });
    }

    const user = id ? getUserById(id) : getUserByEmail(email);
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({ success: true, user });
  } catch (err) {
    console.error("Fetch user error:", err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

app.put("/api/user/profile", (req, res) => {
  try {
    const { id, name, email, role, targetCompany, experience } = req.body || {};
    if (!id) return res.status(400).json({ error: "User id is required" });

    const updated = updateUserProfile({ id, name, email, role, targetCompany, experience });
    res.json({ success: true, user: updated });
  } catch (err) {
    const status = err.statusCode || 500;
    console.error("Profile update error:", err);
    res.status(status).json({ error: err.message || "Failed to update profile" });
  }
});

/* ─── Sessions (Mock Interview Records) ─────────────────────────── */
app.get("/api/sessions", (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: "userId query parameter is required" });
    }
    const sessions = getAllSessions(userId);
    res.json({ success: true, sessions });
  } catch (err) {
    console.error("Fetch sessions error:", err);
    res.status(500).json({ error: "Failed to fetch sessions from database" });
  }
});

app.post("/api/sessions", (req, res) => {
  try {
    const { session, userId } = req.body || {};
    if (!userId) {
      return res.status(400).json({ error: "Authenticated userId is required" });
    }
    if (!session || !session.topic || session.score === undefined) {
      return res.status(400).json({ error: "Invalid session data" });
    }

    const saved = createSession(session, userId);
    res.status(201).json({ success: true, session: saved });
  } catch (err) {
    const status = err.statusCode || 500;
    console.error("Save session error:", err);
    res.status(status).json({ error: err.message || "Failed to save session to database" });
  }
});

app.delete("/api/sessions", (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: "userId query parameter is required" });
    }
    deleteAllSessions(userId);
    res.json({ success: true, message: "Interview sessions cleared" });
  } catch (err) {
    console.error("Delete sessions error:", err);
    res.status(500).json({ error: "Failed to clear sessions" });
  }
});

/* ─── Roadmap Milestones ────────────────────────────────────────── */
app.get("/api/milestones", (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) {
      return res.status(400).json({ error: "userId query parameter is required" });
    }
    const milestones = getCompletedMilestones(userId);
    res.json({ success: true, milestones });
  } catch (err) {
    console.error("Load milestones error:", err);
    res.status(500).json({ error: "Failed to load milestones" });
  }
});

app.post("/api/milestones/toggle", (req, res) => {
  try {
    const { userId, milestoneId } = req.body || {};
    if (!userId || !milestoneId) {
      return res.status(400).json({ error: "userId and milestoneId are required" });
    }

    const updated = toggleMilestoneInDb(userId, milestoneId);
    res.json({ success: true, milestones: updated });
  } catch (err) {
    console.error("Toggle milestone error:", err);
    res.status(500).json({ error: "Failed to toggle milestone" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 PrepAI Database Server running at http://localhost:${PORT}`);
});
