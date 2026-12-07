import { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../api";
import styles from "./Roadmap.module.css";

const ROADMAP_PHASES = [
  {
    id: "phase-1",
    phaseNumber: "Phase 1",
    title: "Foundations & Data Structures",
    topic: "Data Structures & Algorithms",
    description: "Master contiguous memory, pointer chains, time complexity, and core structures.",
    milestones: [
      { id: "m1-1", text: "Big-O Analysis & Space-Time Trade-offs" },
      { id: "m1-2", text: "Arrays, Two-Pointers, and Sliding Window" },
      { id: "m1-3", text: "Linked Lists, Stacks, and Queues" },
      { id: "m1-4", text: "Hash Tables & Collision Handling Strategies" },
      { id: "m1-5", text: "Binary Trees & BST Search/Insert Operations" },
    ],
  },
  {
    id: "phase-2",
    phaseNumber: "Phase 2",
    title: "Algorithms & Systematic Problem Solving",
    topic: "Problem Solving",
    description: "Learn systematic debugging, graph traversals, and dynamic programming patterns.",
    milestones: [
      { id: "m2-1", text: "Breadth-First Search (BFS) & Shortest Path" },
      { id: "m2-2", text: "Depth-First Search (DFS) & Backtracking" },
      { id: "m2-3", text: "Divide-and-Conquer & Sorting Mechanisms" },
      { id: "m2-4", text: "Dynamic Programming: Memoization vs Tabulation" },
      { id: "m2-5", text: "Production Debugging & Heap Analysis Workflows" },
    ],
  },
  {
    id: "phase-3",
    phaseNumber: "Phase 3",
    title: "System Architecture & High-Scale Design",
    topic: "System Design",
    description: "Design fault-tolerant, horizontally scalable distributed services.",
    milestones: [
      { id: "m3-1", text: "Horizontal vs Vertical Scaling & Load Balancing" },
      { id: "m3-2", text: "Caching Strategies: Redis, CDNs, Eviction Policies" },
      { id: "m3-3", text: "SQL vs NoSQL Database Selection & Sharding" },
      { id: "m3-4", text: "Asynchronous Messaging with Kafka / Message Queues" },
      { id: "m3-5", text: "CAP Theorem, Rate Limiting & High Availability" },
    ],
  },
  {
    id: "phase-4",
    phaseNumber: "Phase 4",
    title: "HR, Communication & Culture Fit",
    topic: "HR & Communication",
    description: "Structure professional responses that articulate impact and career alignment.",
    milestones: [
      { id: "m4-1", text: "Elevator Pitch: 'Tell Me About Yourself' (Present-Past-Future)" },
      { id: "m4-2", text: "Strengths & Weaknesses with Actionable Growth Loops" },
      { id: "m4-3", text: "Answering 'Why This Company' with Specific Value Add" },
      { id: "m4-4", text: "Constructive Criticism Reception & Conflict Resolution" },
      { id: "m4-5", text: "Salary & Career Progression Expectation Alignment" },
    ],
  },
  {
    id: "phase-5",
    phaseNumber: "Phase 5",
    title: "Behavioural & Leadership (STAR Method)",
    topic: "Behavioural",
    description: "Demonstrate leadership, ownership, and stakeholder management through concrete examples.",
    milestones: [
      { id: "m5-1", text: "STAR Framework Mastery: Situation, Task, Action, Result" },
      { id: "m5-2", text: "Overcoming Major Project Failure & Retrospective Analysis" },
      { id: "m5-3", text: "Managing Competing Priorities Under Tight Deadlines" },
      { id: "m5-4", text: "Navigating Strategic Disagreements with Management" },
      { id: "m5-5", text: "Initiative & Cross-Functional Team Leadership" },
    ],
  },
];

export default function Roadmap() {
  const { topicScores, navigate, user } = useApp();
  const storageKey = user?.id ? `prepai_completed_milestones_${user.id}` : null;

  // Load completed milestones scoped to the signed-in user
  const [completedMilestones, setCompletedMilestones] = useState(() => {
    if (!storageKey) return [];
    try {
      const stored = localStorage.getItem(storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Sync with SQLite database if online
  useEffect(() => {
    let cancelled = false;
    async function loadDbMilestones() {
      if (user?.id) {
        const res = await api.getMilestones(user.id);
        if (!cancelled && res && res.success && Array.isArray(res.milestones)) {
          setCompletedMilestones(res.milestones);
        }
      }
    }
    loadDbMilestones();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(completedMilestones));
    } catch (e) {
      console.error(e);
    }
  }, [completedMilestones, storageKey]);

  const toggleMilestone = async (id) => {
    setCompletedMilestones((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    if (user?.id) {
      await api.toggleMilestone(user.id, id);
    }
  };

  const totalMilestones = ROADMAP_PHASES.reduce(
    (acc, phase) => acc + phase.milestones.length,
    0
  );
  const progressPercent = Math.round(
    (completedMilestones.length / totalMilestones) * 100
  );

  return (
    <div className={styles.root}>
      {/* Top Bar */}
      <header className={styles.topBar}>
        <div className={styles.logoRow} onClick={() => navigate("dashboard")}>
          <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="url(#rgrad)" />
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
              <linearGradient id="rgrad" x1="0" y1="0" x2="40" y2="40">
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
        {/* Banner */}
        <div className={styles.headerCard}>
          <div>
            <span className={styles.badge}>Step-by-Step Placement Guide</span>
            <h1 className={styles.title}>Your Placement Preparation Roadmap</h1>
            <p className={styles.sub}>
              Master each milestone step by step. Complete targeted mock rounds
              to turn identified weaknesses into interview strengths.
            </p>
          </div>

          <div className={styles.overallProgress}>
            <div className={styles.progressCircle}>
              <span className={styles.progressVal}>{progressPercent}%</span>
              <span className={styles.progressLbl}>Completed</span>
            </div>
            <div className={styles.progressMeta}>
              <strong>{completedMilestones.length}</strong> of{" "}
              <strong>{totalMilestones}</strong> Milestones Checked
            </div>
          </div>
        </div>

        {/* Phase List */}
        <div className={styles.phaseList}>
          {ROADMAP_PHASES.map((phase, idx) => {
            const topicData = topicScores.find((t) => t.topic === phase.topic);
            const hasAttempted = topicData && topicData.sessions > 0 && topicData.score !== null;
            const currentScore = hasAttempted ? topicData.score : 0;
            const completedInPhase = phase.milestones.filter((m) =>
              completedMilestones.includes(m.id)
            ).length;
            const phaseProgress = Math.round(
              (completedInPhase / phase.milestones.length) * 100
            );

            return (
              <div key={phase.id} className={styles.phaseCard}>
                <div className={styles.phaseHeader}>
                  <div className={styles.phaseNumWrap}>
                    <span className={styles.phaseNum}>{idx + 1}</span>
                  </div>

                  <div className={styles.phaseInfo}>
                    <div className={styles.phaseBadgeRow}>
                      <span className={styles.phaseTag}>{phase.phaseNumber}</span>
                      <span className={styles.phaseTopic}>{phase.topic}</span>
                      <span
                        className={`${styles.scorePill} ${
                          hasAttempted
                            ? currentScore >= 75
                              ? styles.scoreGreen
                              : currentScore >= 65
                              ? styles.scoreYellow
                              : styles.scoreRed
                            : styles.scoreYellow
                        }`}
                      >
                        {hasAttempted ? `Proficiency: ${currentScore}%` : "Not Attempted"}
                      </span>
                    </div>

                    <h2 className={styles.phaseTitle}>{phase.title}</h2>
                    <p className={styles.phaseDesc}>{phase.description}</p>
                  </div>

                  <button
                    type="button"
                    className={styles.drillBtn}
                    onClick={() => navigate("interview", { topic: phase.topic })}
                  >
                    Drill {phase.topic.split(" ")[0]} →
                  </button>
                </div>

                {/* Progress bar inside phase */}
                <div className={styles.phaseProgressBarTrack}>
                  <div
                    className={styles.phaseProgressBar}
                    style={{ width: `${phaseProgress}%` }}
                  />
                </div>

                {/* Milestones Checklist */}
                <div className={styles.milestoneGrid}>
                  {phase.milestones.map((m) => {
                    const isChecked = completedMilestones.includes(m.id);
                    return (
                      <label
                        key={m.id}
                        className={`${styles.milestoneItem} ${
                          isChecked ? styles.milestoneDone : ""
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleMilestone(m.id)}
                          className={styles.checkbox}
                        />
                        <span className={styles.milestoneText}>{m.text}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

