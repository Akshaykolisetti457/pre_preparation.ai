import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import path from "node:path";
import crypto from "node:crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, "prepai.db");
const db = new DatabaseSync(dbPath);

// Enable WAL mode and foreign keys
db.exec("PRAGMA journal_mode = WAL;");
db.exec("PRAGMA foreign_keys = ON;");

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    role TEXT,
    target_company TEXT,
    experience TEXT,
    is_guest INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    date TEXT,
    timestamp INTEGER NOT NULL,
    topic TEXT NOT NULL,
    difficulty TEXT NOT NULL,
    score INTEGER NOT NULL,
    questions_count INTEGER NOT NULL,
    feedback_json TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS session_answers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    question_id TEXT NOT NULL,
    question_text TEXT NOT NULL,
    answer_text TEXT,
    score INTEGER NOT NULL,
    skipped INTEGER DEFAULT 0,
    matched_keywords_json TEXT,
    missing_keywords_json TEXT,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS completed_milestones (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    milestone_id TEXT NOT NULL,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, milestone_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

// Safely ensure columns exist if migrating an older database schema
try {
  const cols = db.prepare("PRAGMA table_info(users)").all().map((c) => c.name);
  if (!cols.includes("password_hash")) {
    db.exec("ALTER TABLE users ADD COLUMN password_hash TEXT;");
  }
  if (!cols.includes("is_guest")) {
    db.exec("ALTER TABLE users ADD COLUMN is_guest INTEGER DEFAULT 0;");
  }
} catch (err) {
  console.warn("Schema check note:", err.message);
}

console.log("✅ SQLite Database initialized at:", dbPath);

/* ─── Password Hashing Helpers ──────────────────────────────────── */
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function sanitizeUserRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role || "Software Engineer",
    targetCompany: row.target_company || "Top Tech",
    experience: row.experience || "Placement Preparation",
    isGuest: Boolean(row.is_guest),
    createdAt: row.created_at,
  };
}

/* ─── User Queries & Auth Mutations ─────────────────────────────── */

export function getUserById(id) {
  if (!id) return null;
  const row = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
  return sanitizeUserRow(row);
}

export function getUserByEmail(email) {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  const row = db.prepare("SELECT * FROM users WHERE lower(email) = ?").get(normalized);
  return sanitizeUserRow(row);
}

export function registerUser({ name, email, password, role, targetCompany, experience }) {
  const normalizedEmail = (email || "").trim().toLowerCase();
  const cleanName = (name || "").trim();

  if (!cleanName) throw new Error("Full name is required");
  if (!normalizedEmail) throw new Error("Email is required");
  if (!password || password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE lower(email) = ?")
    .get(normalizedEmail);
  if (existing) {
    const err = new Error("An account with this email already exists. Please sign in.");
    err.statusCode = 409;
    throw err;
  }

  const id = `user_${crypto.randomUUID()}`;
  const passwordHash = hashPassword(password);

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, target_company, experience, is_guest)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0)
  `).run(
    id,
    cleanName,
    normalizedEmail,
    passwordHash,
    role || "Software Engineer",
    targetCompany || "Top Tech",
    experience || "Placement Preparation"
  );

  return getUserById(id);
}

export function authenticateUser({ email, password }) {
  const normalizedEmail = (email || "").trim().toLowerCase();
  if (!normalizedEmail || !password) {
    const err = new Error("Email and password are required");
    err.statusCode = 400;
    throw err;
  }

  const row = db
    .prepare("SELECT * FROM users WHERE lower(email) = ?")
    .get(normalizedEmail);

  if (!row || !row.password_hash || !verifyPassword(password, row.password_hash)) {
    const err = new Error("Invalid email or password");
    err.statusCode = 401;
    throw err;
  }

  return sanitizeUserRow(row);
}

export function createGuestUser() {
  const unique = crypto.randomUUID().slice(0, 8);
  const id = `guest_${crypto.randomUUID()}`;
  const email = `guest_${unique}@prepai.local`;

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, target_company, experience, is_guest)
    VALUES (?, ?, ?, NULL, ?, ?, ?, 1)
  `).run(
    id,
    "Guest Candidate",
    email,
    "Software Engineer",
    "Top Tech",
    "Placement Preparation"
  );

  return getUserById(id);
}

export function updateUserProfile({ id, name, email, role, targetCompany, experience }) {
  const existing = id ? db.prepare("SELECT * FROM users WHERE id = ?").get(id) : null;
  if (!existing) {
    const err = new Error("User account not found");
    err.statusCode = 404;
    throw err;
  }

  const nextEmail = email ? email.trim().toLowerCase() : existing.email;
  if (nextEmail !== existing.email) {
    const conflict = db
      .prepare("SELECT id FROM users WHERE lower(email) = ? AND id != ?")
      .get(nextEmail, existing.id);
    if (conflict) {
      const err = new Error("Another account already uses that email");
      err.statusCode = 409;
      throw err;
    }
  }

  db.prepare(`
    UPDATE users
    SET name = ?, email = ?, role = ?, target_company = ?, experience = ?
    WHERE id = ?
  `).run(
    (name || "").trim() || existing.name,
    nextEmail,
    (role || "").trim() || existing.role,
    (targetCompany || "").trim() || existing.target_company,
    (experience || "").trim() || existing.experience,
    existing.id
  );

  return getUserById(existing.id);
}

export function wipeAllUserData() {
  db.exec("DELETE FROM completed_milestones;");
  db.exec("DELETE FROM session_answers;");
  db.exec("DELETE FROM sessions;");
  db.exec("DELETE FROM users;");
  db.exec("VACUUM;");
}

/* ─── Session Queries & Mutations ───────────────────────────────── */

export function getAllSessions(userId) {
  if (!userId) return [];

  const rows = db
    .prepare("SELECT * FROM sessions WHERE user_id = ? ORDER BY timestamp DESC")
    .all(userId);

  const ansStmt = db.prepare("SELECT * FROM session_answers WHERE session_id = ?");

  return rows.map((row) => {
    const answerRows = ansStmt.all(row.id);
    const answers = answerRows.map((a) => ({
      questionId: a.question_id,
      question: a.question_text,
      answer: a.answer_text,
      score: a.score,
      skipped: Boolean(a.skipped),
      matchedKeywords: JSON.parse(a.matched_keywords_json || "[]"),
      missingKeywords: JSON.parse(a.missing_keywords_json || "[]"),
    }));

    return {
      id: row.id,
      userId: row.user_id,
      date: row.date,
      timestamp: row.timestamp,
      topic: row.topic,
      difficulty: row.difficulty,
      score: row.score,
      questionsCount: row.questions_count,
      feedback: JSON.parse(row.feedback_json || "{}"),
      answers,
    };
  });
}

export function createSession(data, userId) {
  if (!userId) {
    const err = new Error("Authenticated userId is required");
    err.statusCode = 400;
    throw err;
  }

  const userExists = db.prepare("SELECT id FROM users WHERE id = ?").get(userId);
  if (!userExists) {
    const err = new Error("User account does not exist in database");
    err.statusCode = 404;
    throw err;
  }

  const sessionId = data.id || `sess_${Date.now()}`;
  const timestamp = data.timestamp || Date.now();
  const dateStr = data.date || "Just now";

  db.prepare(`
    INSERT INTO sessions (id, user_id, date, timestamp, topic, difficulty, score, questions_count, feedback_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    sessionId,
    userId,
    dateStr,
    timestamp,
    data.topic,
    data.difficulty,
    data.score,
    data.questionsCount || (data.answers ? data.answers.length : 0),
    JSON.stringify(data.feedback || {})
  );

  if (Array.isArray(data.answers)) {
    const answerStmt = db.prepare(`
      INSERT INTO session_answers (session_id, question_id, question_text, answer_text, score, skipped, matched_keywords_json, missing_keywords_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const ans of data.answers) {
      answerStmt.run(
        sessionId,
        ans.questionId || "q",
        ans.question || "",
        ans.answer || "",
        ans.score || 0,
        ans.skipped ? 1 : 0,
        JSON.stringify(ans.matchedKeywords || []),
        JSON.stringify(ans.missingKeywords || [])
      );
    }
  }

  return getAllSessions(userId).find((s) => s.id === sessionId);
}

export function deleteAllSessions(userId) {
  if (!userId) return { success: false };
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  return { success: true };
}

/* ─── Milestone Queries & Mutations ─────────────────────────────── */

export function getCompletedMilestones(userId) {
  if (!userId) return [];
  const rows = db
    .prepare("SELECT milestone_id FROM completed_milestones WHERE user_id = ?")
    .all(userId);
  return rows.map((r) => r.milestone_id);
}

export function toggleMilestoneInDb(userId, milestoneId) {
  if (!userId || !milestoneId) return [];
  const exists = db
    .prepare("SELECT id FROM completed_milestones WHERE user_id = ? AND milestone_id = ?")
    .get(userId, milestoneId);

  if (exists) {
    db.prepare("DELETE FROM completed_milestones WHERE user_id = ? AND milestone_id = ?").run(
      userId,
      milestoneId
    );
  } else {
    db.prepare("INSERT INTO completed_milestones (user_id, milestone_id) VALUES (?, ?)").run(
      userId,
      milestoneId
    );
  }

  return getCompletedMilestones(userId);
}

export { db };
