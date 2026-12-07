import { useState } from "react";
import { useApp } from "../context/AppContext";
import { TOPICS } from "../data/questions";
import styles from "./AllFeedback.module.css";

export default function AllFeedback() {
  const { sessions, navigate } = useApp();
  const [selectedTopic, setSelectedTopic] = useState("All");
  const [expandedId, setExpandedId] = useState(sessions[0]?.id || null);

  const filterOptions = ["All", ...TOPICS];

  const filteredSessions =
    selectedTopic === "All"
      ? sessions
      : sessions.filter((s) => s.topic === selectedTopic);

  const toggleExpand = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className={styles.root}>
      {/* Top Bar */}
      <header className={styles.topBar}>
        <div className={styles.logoRow} onClick={() => navigate("dashboard")}>
          <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="url(#fgrad)" />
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
              <linearGradient id="fgrad" x1="0" y1="0" x2="40" y2="40">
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
        {/* Header */}
        <div className={styles.headerCard}>
          <div>
            <span className={styles.badge}>Interview Performance Archive</span>
            <h1 className={styles.title}>All Feedback & Mock Sessions</h1>
            <p className={styles.sub}>
              Inspect detailed breakdowns, keyword coverage, and AI improvement
              recommendations for every completed mock round.
            </p>
          </div>

          <button
            type="button"
            className={styles.newInterviewBtn}
            onClick={() => navigate("interview")}
          >
            + Start New Mock Round
          </button>
        </div>

        {/* Filter Tabs */}
        <div className={styles.filterRow}>
          {filterOptions.map((opt) => (
            <button
              key={opt}
              type="button"
              className={`${styles.filterBtn} ${
                selectedTopic === opt ? styles.filterActive : ""
              }`}
              onClick={() => setSelectedTopic(opt)}
            >
              {opt}
            </button>
          ))}
        </div>

        {/* Session List */}
        {filteredSessions.length === 0 ? (
          <div className={styles.emptyCard}>
            <p className={styles.emptyText}>
              No interview sessions recorded for "{selectedTopic}".
            </p>
            <button
              type="button"
              className={styles.startRoundBtn}
              onClick={() =>
                navigate("interview", {
                  topic: selectedTopic !== "All" ? selectedTopic : undefined,
                })
              }
            >
              Start {selectedTopic !== "All" ? selectedTopic : "Mock"} Round Now →
            </button>
          </div>
        ) : (
          <div className={styles.sessionList}>
            {filteredSessions.map((sess) => {
              const isExpanded = expandedId === sess.id;
              const isGood = sess.score >= 75;
              const isAvg = sess.score >= 60;

              return (
                <div key={sess.id} className={styles.sessionCard}>
                  {/* Card Header Row */}
                  <div
                    className={styles.cardHeaderRow}
                    onClick={() => toggleExpand(sess.id)}
                  >
                    <div className={styles.leftInfo}>
                      <span
                        className={`${styles.scoreTag} ${
                          isGood
                            ? styles.tagGood
                            : isAvg
                            ? styles.tagAvg
                            : styles.tagLow
                        }`}
                      >
                        {sess.score}%
                      </span>
                      <div className={styles.topicMeta}>
                        <div className={styles.topicRow}>
                          <span className={styles.sessionTopic}>{sess.topic}</span>
                          <span className={styles.difficultyTag}>
                            {sess.difficulty || "Medium"}
                          </span>
                        </div>
                        <span className={styles.sessionDate}>
                          {sess.date} · {sess.questionsCount || sess.answers?.length || 0}{" "}
                          Questions
                        </span>
                      </div>
                    </div>

                    <div className={styles.rightActions}>
                      <button
                        type="button"
                        className={styles.drillTopicBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate("interview", { topic: sess.topic });
                        }}
                      >
                        Retake Topic
                      </button>
                      <span className={styles.expandChevron}>
                        {isExpanded ? "▲" : "▼"}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className={styles.expandedContent}>
                      {/* AI Summary Grid */}
                      <div className={styles.aiReviewGrid}>
                        {/* Positives */}
                        <div className={styles.reviewCol}>
                          <h4 className={styles.positiveTitle}>
                            ✅ Strengths Observed
                          </h4>
                          <ul className={styles.reviewUl}>
                            {(sess.feedback?.positives || []).map((p, i) => (
                              <li key={i}>{p}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Negatives */}
                        <div className={styles.reviewCol}>
                          <h4 className={styles.negativeTitle}>
                            ⚠️ Areas For Improvement
                          </h4>
                          <ul className={styles.reviewUl}>
                            {(sess.feedback?.negatives || []).map((n, i) => (
                              <li key={i}>{n}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Tips */}
                      {sess.feedback?.tips?.length > 0 && (
                        <div className={styles.tipsBanner}>
                          <strong>💡 Key Action Items:</strong>
                          <ul style={{ margin: "4px 0 0 16px", padding: 0 }}>
                            {sess.feedback.tips.map((t, i) => (
                              <li key={i}>{t}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Detailed Questions */}
                      {sess.answers && sess.answers.length > 0 && (
                        <div className={styles.questionSection}>
                          <h4 className={styles.questionsTitle}>
                            Detailed Questions & Answers
                          </h4>
                          <div className={styles.qList}>
                            {sess.answers.map((ans, idx) => (
                              <div key={idx} className={styles.qItem}>
                                <div className={styles.qHeader}>
                                  <span className={styles.qIndex}>Q{idx + 1}</span>
                                  <span className={styles.qText}>{ans.question}</span>
                                  <span
                                    className={`${styles.qScore} ${
                                      ans.score >= 70
                                        ? styles.tagGood
                                        : ans.score >= 50
                                        ? styles.tagAvg
                                        : styles.tagLow
                                    }`}
                                  >
                                    {ans.score}%
                                  </span>
                                </div>
                                <div className={styles.answerText}>
                                  <strong>Candidate Response:</strong>{" "}
                                  {ans.skipped ? (
                                    <em style={{ color: "#ef4444" }}>
                                      (Skipped question)
                                    </em>
                                  ) : (
                                    ans.answer
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

