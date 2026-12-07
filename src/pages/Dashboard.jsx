import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import styles from "./Dashboard.module.css";

/* ─── Improvement Chart ─────────────────────────────────────────── */
function ImprovementChart({ data = [], onStartInterview }) {
  if (!data || data.length === 0) {
    return (
      <div className={styles.chartEmptyState}>
        <div className={styles.chartEmptyIcon}>📈</div>
        <div className={styles.chartEmptyTitle}>No Interview Rounds Completed Yet</div>
        <p className={styles.chartEmptyText}>
          Your score progression curve will begin plotting here after you finish your first mock round. Improvement segments will glow in green, and score declines in red.
        </p>
        <button
          type="button"
          onClick={onStartInterview}
          className={styles.chartEmptyBtn}
        >
          Take First Interview to Start Graph →
        </button>
      </div>
    );
  }

  // Ensure at least 2 points for a line graph
  const displayData = data.length === 1
    ? [{ label: "Start", value: data[0].value }, data[0]]
    : data.slice(-8); // show last 8 sessions

  const W = 460, H = 195;
  const PAD = { top: 28, right: 24, bottom: 34, left: 44 };
  const chartW = W - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;
  const minVal = 0, maxVal = 100;

  const px = (i) => PAD.left + (i / (displayData.length - 1)) * chartW;
  const py = (v) =>
    PAD.top + chartH - ((v - minVal) / (maxVal - minVal)) * chartH;

  const gridYs = [0, 25, 50, 75, 100];

  const segments = displayData.slice(1).map((point, i) => ({
    x1: px(i),
    y1: py(displayData[i].value),
    x2: px(i + 1),
    y2: py(point.value),
    up: point.value >= displayData[i].value,
  }));

  return (
    <div className={styles.chartSvgWrap}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className={styles.chartSvg}
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Horizontal grid lines */}
        {gridYs.map((v) => (
          <g key={v}>
            <line
              x1={PAD.left}
              y1={py(v)}
              x2={W - PAD.right}
              y2={py(v)}
              stroke="rgba(201,168,76,0.12)"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            <text
              x={PAD.left - 8}
              y={py(v) + 4}
              textAnchor="end"
              fontSize="13"
              fill="rgba(240,230,200,0.45)"
              fontFamily="Inter,system-ui,sans-serif"
            >
              {v}%
            </text>
          </g>
        ))}

        {/* Area fills */}
        {segments.map((seg, i) => (
          <polygon
            key={`area-${i}`}
            points={`${seg.x1},${py(minVal)} ${seg.x1},${seg.y1} ${seg.x2},${seg.y2} ${seg.x2},${py(minVal)}`}
            fill={seg.up ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)"}
          />
        ))}

        {/* Line segments — GREEN for improvement, RED for decrement */}
        {segments.map((seg, i) => (
          <line
            key={`seg-${i}`}
            x1={seg.x1}
            y1={seg.y1}
            x2={seg.x2}
            y2={seg.y2}
            stroke={seg.up ? "#22c55e" : "#ef4444"}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        ))}

        {/* Data points */}
        {displayData.map((point, i) => {
          const up = i === 0 || point.value >= displayData[i - 1].value;
          const color = i === 0 ? "#c9a84c" : up ? "#22c55e" : "#ef4444";
          return (
            <g key={`pt-${i}`}>
              <circle
                cx={px(i)}
                cy={py(point.value)}
                r="6"
                fill={color}
                stroke="rgba(11,22,40,0.95)"
                strokeWidth="2.5"
              />
              <text
                x={px(i)}
                y={py(point.value) - 12}
                textAnchor="middle"
                fontSize="13"
                fontWeight="700"
                fill={color}
                fontFamily="Inter,system-ui,sans-serif"
              >
                {point.value}%
              </text>
            </g>
          );
        })}

        {/* X labels */}
        {displayData.map((point, i) => (
          <text
            key={`lbl-${i}`}
            x={px(i)}
            y={H - 8}
            textAnchor="middle"
            fontSize="13"
            fontWeight="500"
            fill="rgba(240,230,200,0.55)"
            fontFamily="Inter,system-ui,sans-serif"
          >
            {point.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

/* ─── Nav Item ──────────────────────────────────────────────────── */
function NavItem({ icon, label, active, collapsed, onClick }) {
  return (
    <button
      className={`${styles.navItem} ${active ? styles.navActive : ""}`}
      onClick={onClick}
      title={collapsed ? label : undefined}
      type="button"
    >
      <span className={styles.navIcon}>{icon}</span>
      {!collapsed && <span className={styles.navLabel}>{label}</span>}
      {active && !collapsed && <span className={styles.navDot} />}
    </button>
  );
}

/* ─── Main Dashboard ────────────────────────────────────────────── */
export default function Dashboard() {
  const {
    user,
    stats,
    weaknesses,
    latestSession,
    scoreHistory,
    dbConnected,
    navigate,
    logout,
  } = useApp();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [startingInterview, setStartingInterview] = useState(false);

  // Prevent background scrolling when drawer is open, and reset on desktop resize
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    const handleResize = () => {
      if (window.innerWidth > 900 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("resize", handleResize);
    };
  }, [mobileMenuOpen]);

  const displayName = user?.name || "Candidate";

  const handleMockInterview = (topic) => {
    setStartingInterview(true);
    setTimeout(() => {
      setStartingInterview(false);
      navigate("interview", topic ? { topic } : {});
    }, 350);
  };

  const navItems = [
    { id: "dashboard", icon: "⬡", label: "Dashboard", page: "dashboard" },
    { id: "interviews", icon: "🎤", label: "Mock Interview", page: "interview" },
    { id: "feedback", icon: "📋", label: "Feedback & History", page: "feedback" },
    { id: "roadmap", icon: "🗺️", label: "Improvement Roadmap", page: "roadmap" },
    { id: "profile", icon: "👤", label: "Profile & Goals", page: "profile" },
  ];

  const hasSessions = stats.totalSessions > 0;

  const statCards = [
    {
      label: "Overall Score",
      value: hasSessions ? `${stats.avgScore}%` : "0%",
      icon: "🎯",
      change: hasSessions ? (stats.avgScore >= 70 ? "+6%" : "-2%") : "--",
      up: hasSessions ? stats.avgScore >= 70 : true,
    },
    {
      label: "Sessions Done",
      value: `${stats.totalSessions}`,
      icon: "🎤",
      change: hasSessions ? `+${stats.totalSessions}` : "0",
      up: true,
    },
    {
      label: "Global Rank",
      value: stats.rank || "Unranked",
      icon: "🏅",
      change: hasSessions ? "Active" : "--",
      up: true,
    },
    {
      label: "Day Streak",
      value: `🔥 ${stats.streak}d`,
      icon: "⚡",
      change: hasSessions ? "+1" : "0",
      up: true,
    },
  ];

  return (
    <div className={styles.root}>
      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ─── Sidebar ───────────────────────────────────────── */}
      <aside
        className={`${styles.sidebar} ${
          collapsed ? styles.sidebarCollapsed : ""
        } ${mobileMenuOpen ? styles.sidebarMobileOpen : ""}`}
      >
        {/* Logo */}
        <div className={styles.sidebarLogo}>
          <div className={styles.logoMark}>
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
              <rect width="40" height="40" rx="10" fill="url(#dg)" />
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
                <linearGradient id="dg" x1="0" y1="0" x2="40" y2="40">
                  <stop offset="0%" stopColor="#c9a84c" />
                  <stop offset="100%" stopColor="#8b6914" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          {!collapsed && <span className={styles.logoText}>PrepAI</span>}

          {/* Close button inside sidebar on mobile */}
          <button
            type="button"
            className={styles.sidebarCloseBtn}
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {/* Nav */}
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <NavItem
              key={item.id}
              icon={item.icon}
              label={item.label}
              active={item.page === "dashboard"}
              collapsed={collapsed}
              onClick={() => {
                navigate(item.page);
                setMobileMenuOpen(false);
              }}
            />
          ))}
        </nav>

        {/* User + logout */}
        <div className={styles.sidebarBottom}>
          {!collapsed && (
            <button
              className={styles.logoutBtn}
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
              }}
              type="button"
            >
              ← Log out
            </button>
          )}
          <div
            className={styles.userRow}
            onClick={() => {
              navigate("profile");
              setMobileMenuOpen(false);
            }}
            title="View Profile"
          >
            <div className={styles.avatar}>
              {displayName.charAt(0).toUpperCase()}
            </div>
            {!collapsed && (
              <div className={styles.userInfo}>
                <span className={styles.userName}>{displayName}</span>
                <span className={styles.userRole}>{user?.role || "Interview Prep"}</span>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* ─── Main Content ──────────────────────────────────── */}
      <main className={styles.main}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              className={styles.menuBtn}
              onClick={() => {
                // On phones & portrait tablets, toggle drawer; on desktop toggle collapse
                if (window.innerWidth <= 900) {
                  setMobileMenuOpen((prev) => !prev);
                } else {
                  setCollapsed((v) => !v);
                }
              }}
              title="Toggle navigation"
              type="button"
              aria-label="Toggle navigation menu"
            >
              ☰
            </button>
            <div className={styles.greetingBlock}>
              <div className={styles.titleWithBadge}>
                <h1 className={styles.greeting}>
                  Welcome, {displayName} 👋
                </h1>
                <span
                  className={`${styles.dbPill} ${
                    dbConnected ? styles.dbPillConnected : styles.dbPillLocal
                  }`}
                >
                  <span className={styles.dbPillDot} />
                  {dbConnected ? "SQLite DB Active" : "Local Sync Ready"}
                </span>
              </div>
              <p className={styles.greetingSub}>
                Placement readiness tracker · Target: {user?.targetCompany || "Top Tech"}
              </p>
            </div>
          </div>

          <button
            className={`${styles.mockBtn} ${
              startingInterview ? styles.mockBtnLoading : ""
            }`}
            onClick={() => handleMockInterview()}
            disabled={startingInterview}
            type="button"
          >
            {startingInterview ? (
              <>
                <span className={styles.spinner} /> Preparing Interview…
              </>
            ) : (
              <>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
                Start Mock Interview
              </>
            )}
          </button>
        </header>

        {/* ─── Stat cards ──────────────────────────────────── */}
        <div className={styles.statsGrid}>
          {statCards.map((s) => (
            <div key={s.label} className={styles.statCard}>
              <div className={styles.statIcon}>{s.icon}</div>
              <div className={styles.statBody}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
              <span
                className={`${styles.statBadge} ${
                  s.up ? styles.badgeUp : styles.badgeDown
                }`}
              >
                {s.change}
              </span>
            </div>
          ))}
        </div>

        {/* ─── Middle row: Weakness + Feedback ─────────────── */}
        <div className={styles.midRow}>
          {/* Weakness Found */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardTitle}>⚠️ Weaknesses Detected</span>
              <button
                type="button"
                className={styles.cardBadge}
                onClick={() => navigate("roadmap")}
              >
                View Roadmap →
              </button>
            </div>

            {!hasSessions ? (
              <div className={styles.emptyBox}>
                <span className={styles.emptyEmoji}>🎯</span>
                <span className={styles.emptyTitle}>
                  No Weaknesses Detected Yet
                </span>
                <p className={styles.emptyDesc}>
                  Complete your first mock interview to evaluate your technical skills and pinpoint specific areas that need improvement.
                </p>
                <button
                  type="button"
                  onClick={() => handleMockInterview()}
                  className={styles.primaryActionBtn}
                >
                  Start First Interview →
                </button>
              </div>
            ) : weaknesses.length === 0 ? (
              <div className={styles.emptyBox}>
                <span className={styles.emptyEmoji}>🎉</span>
                <div className={styles.allClearTitle}>
                  All Evaluated Topics Above 72%
                </div>
                <p className={styles.emptyDesc}>
                  No critical weaknesses detected in your completed rounds!
                </p>
              </div>
            ) : (
              <div className={styles.weaknessList}>
                {weaknesses.map((w) => {
                  const color =
                    w.score < 60 ? "red" : w.score < 72 ? "yellow" : "green";
                  return (
                    <div key={w.label} className={styles.weaknessItem}>
                      <div className={styles.weaknessRow}>
                        <span className={styles.weaknessLabel}>{w.label}</span>
                        <div className={styles.weaknessActionGroup}>
                          <span
                            className={`${styles.weaknessScore} ${
                              styles[`score_${color}`]
                            }`}
                          >
                            {w.score}%
                          </span>
                          <button
                            type="button"
                            onClick={() => handleMockInterview(w.label)}
                            className={styles.practiceBtn}
                            title={`Drill ${w.label}`}
                          >
                            Practice
                          </button>
                        </div>
                      </div>
                      <div className={styles.barBg}>
                        <div
                          className={`${styles.barFill} ${styles[`bar_${color}`]}`}
                          style={{ width: `${Math.max(w.score, 8)}%` }}
                        />
                      </div>
                      {w.tip && (
                        <span className={styles.weaknessTip}>
                          {color === "red" ? "🔴" : "🟡"} {w.tip}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* AI Feedback */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <span className={styles.cardTitle}>🧠 AI Feedback & Analysis</span>
              <span className={styles.cardBadge}>
                {latestSession ? latestSession.date : "Awaiting Round"}
              </span>
            </div>

            {!latestSession ? (
              <div className={styles.emptyBox}>
                <span className={styles.emptyEmoji}>📋</span>
                <span className={styles.emptyTitle}>
                  Awaiting First Mock Interview
                </span>
                <p className={styles.emptyDesc}>
                  Once you take an interview, the AI will evaluate your answers against keyword criteria and generate personalized positive feedback and actionable guidance here.
                </p>
                <button
                  type="button"
                  onClick={() => handleMockInterview()}
                  className={styles.primaryActionBtn}
                >
                  Take Your First Round →
                </button>
              </div>
            ) : (
              <>
                <div className={styles.feedbackSession}>
                  {`Latest: ${latestSession.topic} (${latestSession.difficulty})`}
                </div>
                <div className={styles.feedbackList}>
                  {(latestSession.feedback?.positives || []).map((text, i) => (
                    <div key={`pos-${i}`} className={`${styles.feedbackItem} ${styles.fi_pos}`}>
                      <span className={styles.fiDot}>✅</span>
                      <span>{text}</span>
                    </div>
                  ))}
                  {(latestSession.feedback?.negatives || []).map((text, i) => (
                    <div key={`neg-${i}`} className={`${styles.feedbackItem} ${styles.fi_neg}`}>
                      <span className={styles.fiDot}>❌</span>
                      <span>{text}</span>
                    </div>
                  ))}
                  {(latestSession.feedback?.tips || []).map((text, i) => (
                    <div key={`tip-${i}`} className={`${styles.feedbackItem} ${styles.fi_tip}`}>
                      <span className={styles.fiDot}>💡</span>
                      <span>{text}</span>
                    </div>
                  ))}
                </div>
                <button
                  className={styles.viewReportBtn}
                  onClick={() => navigate("feedback")}
                  type="button"
                >
                  View Full Interview History & Reports →
                </button>
              </>
            )}
          </div>
        </div>

        {/* ─── Improvement Graph ───────────────────────────── */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <span className={styles.cardTitle}>📈 Score Improvement Trajectory</span>
              <p className={styles.chartSub}>
                Chronological scores across all mock sessions
              </p>
            </div>
            <div className={styles.chartLegend}>
              <span className={styles.legendGreen}>▲ Improvement</span>
              <span className={styles.legendRed}>▼ Decline</span>
            </div>
          </div>
          <ImprovementChart
            data={scoreHistory}
            onStartInterview={() => handleMockInterview()}
          />
        </div>
      </main>
    </div>
  );
}
