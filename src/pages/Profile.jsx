import { useState } from "react";
import { useApp } from "../context/AppContext";
import styles from "./Profile.module.css";

export default function Profile() {
  const {
    user,
    stats,
    sessions,
    updateUser,
    clearSessions,
    navigate,
    logout,
  } = useApp();

  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    role: user?.role || "Software Engineer",
    targetCompany: user?.targetCompany || "Top Tech",
    experience: user?.experience || "Placement Preparation",
  });

  const [message, setMessage] = useState({ text: "", type: "success" });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const res = await updateUser(form);
    if (res?.success === false) {
      setMessage({ text: res.error || "Failed to save profile details.", type: "error" });
    } else {
      setMessage({ text: "Profile details saved successfully!", type: "success" });
    }
    setTimeout(() => setMessage({ text: "", type: "success" }), 3500);
  };

  const handleClearHistory = async () => {
    if (
      window.confirm(
        "Are you sure you want to clear your interview practice history? This will reset all your stats to 0."
      )
    ) {
      await clearSessions();
      setMessage({ text: "Interview history cleared. All metrics reset to 0.", type: "success" });
      setTimeout(() => setMessage({ text: "", type: "success" }), 3500);
    }
  };

  // Compute best score & lowest score from real completed sessions only
  const scores = sessions.map((s) => s.score);
  const hasScores = scores.length > 0;
  const bestScore = hasScores ? `${Math.max(...scores)}%` : "--";
  const lowestScore = hasScores ? `${Math.min(...scores)}%` : "--";

  return (
    <div className={styles.root}>
      {/* Top Bar */}
      <header className={styles.topBar}>
        <div className={styles.logoRow} onClick={() => navigate("dashboard")}>
          <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="url(#pgrad)" />
            <path
              d="M10 28 L20 12 L30 28"
              stroke="#fff"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <circle cx="20" cy="20" r="3" fill="#fff" opacity="0.9" />
            <defs>
              <linearGradient id="pgrad" x1="0" y1="0" x2="40" y2="40">
                <stop offset="0%" stopColor="#c9a84c" />
                <stop offset="100%" stopColor="#8b6914" />
              </linearGradient>
            </defs>
          </svg>
          <span className={styles.logoText}>PrepAI</span>
        </div>

        <button
          className={styles.backBtn}
          onClick={() => navigate("dashboard")}
          type="button"
        >
          ← Dashboard
        </button>
      </header>

      <div className={styles.container}>
        {/* Profile Card Header */}
        <div className={styles.userBanner}>
          <div className={styles.avatarLarge}>
            {(form.name || "C").charAt(0).toUpperCase()}
          </div>
          <div className={styles.bannerInfo}>
            <span className={styles.badge}>
              {user?.isGuest ? "Guest Candidate Profile" : "Candidate Profile"}
            </span>
            <h1 className={styles.bannerName}>{form.name || "Candidate"}</h1>
            <p className={styles.bannerSub}>
              {form.role} · Targeting: {form.targetCompany}
            </p>
          </div>
          <button
            type="button"
            className={styles.logoutBtn}
            onClick={logout}
          >
            Log Out
          </button>
        </div>

        {message.text && (
          <div
            className={
              message.type === "error" ? styles.alertError : styles.alertBanner
            }
          >
            {message.text}
          </div>
        )}

        <div className={styles.gridRow}>
          {/* Left: Edit Profile Form */}
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>Placement Objectives & Details</h2>
            <p className={styles.cardSub}>
              Customize your target roles and interview parameters.
            </p>

            <form onSubmit={handleSave} className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label} htmlFor="name">
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="role">
                  Target Job Role
                </label>
                <input
                  id="role"
                  name="role"
                  type="text"
                  placeholder="e.g. Software Engineer, Frontend Architect"
                  value={form.role}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="targetCompany">
                  Target Companies
                </label>
                <input
                  id="targetCompany"
                  name="targetCompany"
                  type="text"
                  placeholder="e.g. Google, Microsoft, Atlassian"
                  value={form.targetCompany}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>

              <div className={styles.field}>
                <label className={styles.label} htmlFor="experience">
                  Experience / Level
                </label>
                <input
                  id="experience"
                  name="experience"
                  type="text"
                  placeholder="e.g. 2+ Years / Final Year Student"
                  value={form.experience}
                  onChange={handleChange}
                  className={styles.input}
                />
              </div>

              <button type="submit" className={styles.saveBtn}>
                Save Profile Changes
              </button>
            </form>
          </div>

          {/* Right: Performance Metrics & History Management */}
          <div className={styles.statsColumn}>
            {/* Stats Summary */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Cumulative Placement Metrics</h2>
              <p className={styles.cardSub}>
                Calculated strictly from your completed mock rounds.
              </p>

              <div className={styles.metricsList}>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>Average Proficiency</span>
                  <span className={styles.metricVal}>{hasScores ? `${stats.avgScore}%` : "0%"}</span>
                </div>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>Total Mock Sessions</span>
                  <span className={styles.metricVal}>{stats.totalSessions}</span>
                </div>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>Best Round Score</span>
                  <span className={styles.metricValGood}>{bestScore}</span>
                </div>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>Lowest Round Score</span>
                  <span className={styles.metricValNeeds}>{lowestScore}</span>
                </div>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>Active Day Streak</span>
                  <span className={styles.metricVal}>🔥 {stats.streak} Days</span>
                </div>
                <div className={styles.metricItem}>
                  <span className={styles.metricLabel}>Simulated Cohort Rank</span>
                  <span className={styles.metricVal}>{stats.rank}</span>
                </div>
              </div>
            </div>

            {/* Data Management & Danger Zone */}
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Data & History Controls</h2>
              <p className={styles.cardSub}>
                Manage your stored interview records and practice history.
              </p>

              <div className={styles.controlsCol}>
                <button
                  type="button"
                  className={styles.clearBtn}
                  onClick={handleClearHistory}
                >
                  🗑️ Clear All Interview History (Reset to 0)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
