import { useApp } from "../context/AppContext";
import styles from "./BottomNav.module.css";

export default function BottomNav() {
  const { page, user, navigate, interviewInProgress } = useApp();

  // Do not show bottom nav when logged out, on login screen, or during active interview
  if (!user || page === "login" || (page === "interview" && interviewInProgress)) {
    return null;
  }

  const tabs = [
    { id: "dashboard", icon: "⬡", label: "Home" },
    { id: "interview", icon: "🎤", label: "Mock" },
    { id: "roadmap", icon: "🗺️", label: "Roadmap" },
    { id: "feedback", icon: "📋", label: "Feedback" },
    { id: "profile", icon: "👤", label: "Profile" },
  ];

  return (
    <nav className={styles.bottomNav} aria-label="Mobile and tablet navigation">
      {tabs.map((tab) => {
        const isActive = page === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tabBtn} ${isActive ? styles.activeTab : ""}`}
            onClick={() => navigate(tab.id)}
            aria-label={tab.label}
            aria-current={isActive ? "page" : undefined}
          >
            <span className={styles.tabIcon}>{tab.icon}</span>
            <span className={styles.tabLabel}>{tab.label}</span>
            {isActive && <span className={styles.activeDot} />}
          </button>
        );
      })}
    </nav>
  );
}
