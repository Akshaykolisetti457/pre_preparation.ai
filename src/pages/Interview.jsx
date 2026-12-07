import { useState, useEffect, useRef, useCallback } from "react";
import { useApp } from "../context/AppContext";
import {
  TOPICS,
  TOPIC_META,
  DIFFICULTIES,
  questionBank,
  scoreAnswer,
  generateSessionFeedback,
} from "../data/questions";
import styles from "./Interview.module.css";

export default function Interview() {
  const { pageProps, navigate, addSession, user, setInterviewInProgress } = useApp();

  // Setup state
  const [selectedTopic, setSelectedTopic] = useState(
    pageProps?.topic && TOPICS.includes(pageProps.topic)
      ? pageProps.topic
      : TOPICS[0]
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState("Medium");
  const [questionCount, setQuestionCount] = useState(3);

  // Flow stage: 'setup' | 'interview' | 'results'
  const [stage, setStage] = useState("setup");

  // Sync active interview state to prevent accidental tab switches on mobile
  useEffect(() => {
    if (stage === "interview") {
      setInterviewInProgress(true);
    } else {
      setInterviewInProgress(false);
    }
    return () => {
      setInterviewInProgress(false);
    };
  }, [stage, setInterviewInProgress]);

  // Interview execution state
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(180);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported] = useState(
    () =>
      typeof window !== "undefined" &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );

  // Results state
  const [resultsData, setResultsData] = useState(null);

  const recognitionRef = useRef(null);
  const currentIndexRef = useRef(currentIndex);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  const stopSpeechSafely = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors if recognition already ended
      }
    }
    setIsListening(false);
  }, []);

  // Setup speech recognition once safely
  useEffect(() => {
    if (!speechSupported) return;
    try {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) return;

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = "en-US";

      recognition.onresult = (event) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + " ";
          }
        }
        const trimmed = finalTranscript.trim();
        if (trimmed) {
          const idx = currentIndexRef.current;
          setAnswers((prev) => ({
            ...prev,
            [idx]: ((prev[idx] || "") + " " + trimmed).trim(),
          }));
        }
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;

      return () => {
        try {
          recognition.stop();
        } catch {
          // Ignore cleanup stop errors
        }
      };
    } catch (err) {
      console.warn("Speech recognition unavailable on this device", err);
    }
  }, [speechSupported]);

  // Next Question
  const handleNextQuestion = useCallback(() => {
    stopSpeechSafely();
    setCurrentIndex((prevIdx) => {
      const nextIdx = prevIdx + 1;
      if (nextIdx < questions.length) {
        setTimeLeft(questions[nextIdx].timeLimit || 180);
        setShowHint(false);
        return nextIdx;
      }
      return prevIdx;
    });
  }, [questions, stopSpeechSafely]);

  // Finish and compute deterministic score
  const handleFinishInterview = useCallback(() => {
    stopSpeechSafely();

    const scoredAnswers = questions.map((q, idx) => {
      const ansText = answers[idx] || "";
      const isSkipped = ansText.trim().length === 0;
      const score = isSkipped ? 0 : scoreAnswer(ansText, q);
      const matchedKeywords = q.keywords.filter((kw) =>
        ansText.toLowerCase().includes(kw.toLowerCase())
      );
      const missingKeywords = q.keywords.filter(
        (kw) => !ansText.toLowerCase().includes(kw.toLowerCase())
      );

      return {
        questionId: q.id,
        question: q.question,
        answer: ansText,
        score,
        skipped: isSkipped,
        matchedKeywords,
        missingKeywords,
      };
    });

    const totalScore = Math.round(
      scoredAnswers.reduce((sum, item) => sum + item.score, 0) /
        Math.max(1, scoredAnswers.length)
    );

    const feedback = generateSessionFeedback(scoredAnswers, questions);

    const sessionRecord = {
      id: `sess-${Date.now()}`,
      date: "Just now",
      timestamp: Date.now(),
      topic: selectedTopic,
      difficulty: selectedDifficulty,
      score: totalScore,
      questionsCount: questions.length,
      answers: scoredAnswers,
      feedback,
    };

    addSession(sessionRecord);
    setResultsData(sessionRecord);
    setStage("results");
  }, [answers, questions, selectedTopic, selectedDifficulty, addSession, stopSpeechSafely]);

  // Single 1-second interval while interview active & not paused
  useEffect(() => {
    if (stage !== "interview" || isTimerPaused) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, isTimerPaused]);

  // Auto-advance or finish when timer hits 0
  useEffect(() => {
    if (stage !== "interview" || isTimerPaused || timeLeft > 0) return;

    const timeout = setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        handleNextQuestion();
      } else {
        handleFinishInterview();
      }
    }, 0);

    return () => clearTimeout(timeout);
  }, [stage, isTimerPaused, timeLeft, currentIndex, questions.length, handleNextQuestion, handleFinishInterview]);

  // Start Interview
  const handleStartInterview = () => {
    const availableQuestions =
      questionBank[selectedTopic]?.[selectedDifficulty] || [];
    // Take ordered questions up to questionCount (zero random data)
    const selected = availableQuestions.slice(0, questionCount);

    if (selected.length === 0) {
      alert("No questions found for this topic/difficulty combination.");
      return;
    }

    setQuestions(selected);
    setCurrentIndex(0);
    setAnswers({});
    setTimeLeft(selected[0].timeLimit || 180);
    setIsTimerPaused(false);
    setShowHint(false);
    setStage("interview");
  };

  // Change answer
  const handleAnswerChange = (val) => {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: val,
    }));
  };

  // Toggle voice recognition safely
  const toggleSpeech = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      stopSpeechSafely();
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.warn("Speech start error", err);
        setIsListening(false);
      }
    }
  };

  // Prev Question
  const handlePrevQuestion = () => {
    stopSpeechSafely();
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1;
      setCurrentIndex(prevIdx);
      setTimeLeft(questions[prevIdx].timeLimit || 180);
      setShowHint(false);
    }
  };

  // Skip Question
  const handleSkipQuestion = () => {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: "", // blank means skipped
    }));
    if (currentIndex < questions.length - 1) {
      handleNextQuestion();
    } else {
      handleFinishInterview();
    }
  };

  // Format seconds to MM:SS
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  // Current question data
  const currentQ = questions[currentIndex];
  const currentAnswer = answers[currentIndex] || "";
  const wordCount = currentAnswer.trim()
    ? currentAnswer.trim().split(/\s+/).length
    : 0;

  // Real-time matched keywords count
  const matchedCount = currentQ
    ? currentQ.keywords.filter((kw) =>
        currentAnswer.toLowerCase().includes(kw.toLowerCase())
      ).length
    : 0;

  return (
    <div className={styles.root}>
      {/* Top Header */}
      <header className={styles.topBar}>
        <div className={styles.logoRow} onClick={() => navigate("dashboard")}>
          <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
            <rect width="40" height="40" rx="10" fill="url(#igrad)" />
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
              <linearGradient id="igrad" x1="0" y1="0" x2="40" y2="40">
                <stop offset="0%" stopColor="#c9a84c" />
                <stop offset="100%" stopColor="#8b6914" />
              </linearGradient>
            </defs>
          </svg>
          <span className={styles.logoText}>PrepAI</span>
        </div>

        <button
          className={styles.exitBtn}
          onClick={() => {
            if (
              stage === "interview" &&
              !window.confirm("Exit interview in progress? Your progress will not be saved.")
            ) {
              return;
            }
            navigate("dashboard");
          }}
          type="button"
        >
          ✕ Exit
        </button>
      </header>

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 1. SETUP STAGE                                                */}
      {/* ───────────────────────────────────────────────────────────── */}
      {stage === "setup" && (
        <div className={styles.container}>
          <div className={styles.setupCard}>
            <div className={styles.setupHeader}>
              <span className={styles.setupBadge}>Configure Mock Round</span>
              <h1 className={styles.setupTitle}>Start Your Placement Interview</h1>
              <p className={styles.setupSub}>
                Select your interview target. Questions are evaluated with
                deterministic criteria to identify specific knowledge gaps.
              </p>
            </div>

            {/* Select Topic */}
            <div className={styles.section}>
              <label className={styles.sectionLabel}>1. Select Target Topic</label>
              <div className={styles.topicGrid}>
                {TOPICS.map((topic) => {
                  const meta = TOPIC_META[topic] || { icon: "🎯", time: "20 min" };
                  const isSelected = selectedTopic === topic;
                  return (
                    <button
                      key={topic}
                      type="button"
                      className={`${styles.topicCard} ${
                        isSelected ? styles.topicActive : ""
                      }`}
                      onClick={() => setSelectedTopic(topic)}
                    >
                      <span className={styles.topicIcon}>{meta.icon}</span>
                      <span className={styles.topicName}>{topic}</span>
                      <span className={styles.topicTime}>{meta.time}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Select Difficulty */}
            <div className={styles.section}>
              <label className={styles.sectionLabel}>2. Select Difficulty Level</label>
              <div className={styles.diffRow}>
                {DIFFICULTIES.map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    className={`${styles.diffBtn} ${
                      selectedDifficulty === diff ? styles.diffActive : ""
                    }`}
                    onClick={() => setSelectedDifficulty(diff)}
                  >
                    {diff === "Easy" && "🌱 "}
                    {diff === "Medium" && "⚖️ "}
                    {diff === "Hard" && "🔥 "}
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            {/* Select Question Count */}
            <div className={styles.section}>
              <label className={styles.sectionLabel}>3. Number of Questions</label>
              <div className={styles.diffRow}>
                {[3, 5].map((count) => (
                  <button
                    key={count}
                    type="button"
                    className={`${styles.diffBtn} ${
                      questionCount === count ? styles.diffActive : ""
                    }`}
                    onClick={() => setQuestionCount(count)}
                  >
                    {count} Questions ({count * 3} min round)
                  </button>
                ))}
              </div>
            </div>

            {/* Summary & Start */}
            <div className={styles.setupFooter}>
              <div className={styles.summaryBox}>
                <span>Selected:</span>
                <strong>{selectedTopic}</strong> · <span>{selectedDifficulty}</span> ·{" "}
                <span>{questionCount} Questions</span>
              </div>
              <button
                type="button"
                className={styles.startBtn}
                onClick={handleStartInterview}
              >
                Begin Mock Round →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 2. INTERVIEW STAGE                                            */}
      {/* ───────────────────────────────────────────────────────────── */}
      {stage === "interview" && currentQ && (
        <div className={styles.container}>
          {/* Progress & Status Bar */}
          <div className={styles.statusBar}>
            <div className={styles.statusLeft}>
              <span className={styles.badgeTopic}>{selectedTopic}</span>
              <span className={styles.badgeDiff}>{selectedDifficulty}</span>
              <span className={styles.qCounter}>
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>

            <div className={styles.statusRight}>
              {/* Timer */}
              <div
                className={`${styles.timerBox} ${
                  timeLeft < 30 ? styles.timerUrgent : ""
                }`}
              >
                <span className={styles.timerIcon}>⏱</span>
                <span className={styles.timerText}>{formatTime(timeLeft)}</span>
                <button
                  type="button"
                  className={styles.timerPauseBtn}
                  onClick={() => setIsTimerPaused(!isTimerPaused)}
                  title={isTimerPaused ? "Resume Timer" : "Pause Timer"}
                >
                  {isTimerPaused ? "▶" : "⏸"}
                </button>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className={styles.progressTrack}>
            <div
              className={styles.progressBar}
              style={{
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
              }}
            />
          </div>

          {/* Question Box */}
          <div className={styles.questionCard}>
            <div className={styles.questionMeta}>
              <span className={styles.qLabel}>Interview Question</span>
              <button
                type="button"
                className={styles.hintToggle}
                onClick={() => setShowHint(!showHint)}
              >
                {showHint ? "Hide Hint" : "💡 Need a Hint?"}
              </button>
            </div>

            <h2 className={styles.questionTitle}>{currentQ.question}</h2>

            {showHint && (
              <div className={styles.hintBox}>
                <strong>Hint:</strong> {currentQ.hint}
              </div>
            )}

            {/* Answer Input Area */}
            <div className={styles.answerArea}>
              <div className={styles.answerHeader}>
                <label className={styles.answerLabel} htmlFor="interview-answer">
                  Your Response:
                </label>
                <div className={styles.inputTools}>
                  {speechSupported && (
                    <button
                      type="button"
                      className={`${styles.micBtn} ${
                        isListening ? styles.micActive : ""
                      }`}
                      onClick={toggleSpeech}
                      title="Toggle Speech to Text"
                    >
                      {isListening ? "🔴 Listening…" : "🎙️ Speak Answer"}
                    </button>
                  )}
                  {currentAnswer && (
                    <button
                      type="button"
                      className={styles.clearBtn}
                      onClick={() => handleAnswerChange("")}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <textarea
                id="interview-answer"
                className={styles.answerTextarea}
                placeholder="Type or speak your answer here. Provide specific examples, trade-offs, and clear structure (e.g. STAR method or component breakdowns)..."
                rows={9}
                value={currentAnswer}
                onChange={(e) => handleAnswerChange(e.target.value)}
              />

              <div className={styles.answerFooter}>
                <div className={styles.wordMetrics}>
                  <span>Words: {wordCount}</span>
                  <span>·</span>
                  <span
                    className={
                      matchedCount >= 2 ? styles.metricsGood : styles.metricsNeutral
                    }
                  >
                    Key Concepts Covered: {matchedCount} / {currentQ.keywords.length}
                  </span>
                </div>
                <div className={styles.answerTip}>
                  Tip: Aim for at least 30-50 words with technical terms.
                </div>
              </div>
            </div>

            {/* Controls */}
            <div className={styles.controlsRow}>
              <button
                type="button"
                className={styles.navBtn}
                onClick={handlePrevQuestion}
                disabled={currentIndex === 0}
              >
                ← Previous
              </button>

              <button
                type="button"
                className={styles.skipBtn}
                onClick={handleSkipQuestion}
              >
                Skip Question
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  className={styles.nextBtn}
                  onClick={handleNextQuestion}
                >
                  Next Question →
                </button>
              ) : (
                <button
                  type="button"
                  className={styles.finishBtn}
                  onClick={handleFinishInterview}
                >
                  Finish & Get Evaluation ✓
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────── */}
      {/* 3. RESULTS & FEEDBACK STAGE                                   */}
      {/* ───────────────────────────────────────────────────────────── */}
      {stage === "results" && resultsData && (
        <div className={styles.container}>
          <div className={styles.resultsCard}>
            {/* Top Score Banner */}
            <div className={styles.scoreBanner}>
              <div className={styles.scoreCircleWrap}>
                <div
                  className={`${styles.scoreCircle} ${
                    resultsData.score >= 75
                      ? styles.circleGood
                      : resultsData.score >= 60
                      ? styles.circleAverage
                      : styles.circleNeedsWork
                  }`}
                >
                  <span className={styles.scoreNumber}>{resultsData.score}%</span>
                  <span className={styles.scoreUnit}>Overall Score</span>
                </div>
              </div>

              <div className={styles.scoreDetails}>
                <span className={styles.resultTopicBadge}>
                  {resultsData.topic} · {resultsData.difficulty}
                </span>
                <h1 className={styles.resultHeading}>
                  {resultsData.score >= 80
                    ? "Placement Ready! Outstanding Round"
                    : resultsData.score >= 65
                    ? "Solid Foundation — Target Areas Identified"
                    : "Practice Recommended — Key Concepts Missing"}
                </h1>
                <p className={styles.resultSub}>
                  Candidate: <strong>{user?.name || "Candidate"}</strong> · Evaluated:{" "}
                  {resultsData.date} · {resultsData.questionsCount} Questions
                </p>
              </div>
            </div>

            {/* AI Feedback Highlights */}
            <div className={styles.aiReviewSection}>
              <h3 className={styles.reviewHeading}>🧠 AI Evaluation & Action Items</h3>
              <div className={styles.feedbackGrid}>
                {/* Positives */}
                <div className={styles.feedbackCol}>
                  <h4 className={styles.colTitlePositive}>✅ What Went Well</h4>
                  <ul className={styles.feedbackUl}>
                    {resultsData.feedback.positives.map((p, i) => (
                      <li key={i} className={styles.feedbackLiPositive}>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Negatives */}
                <div className={styles.feedbackCol}>
                  <h4 className={styles.colTitleNegative}>⚠️ Areas to Improve</h4>
                  <ul className={styles.feedbackUl}>
                    {resultsData.feedback.negatives.map((n, i) => (
                      <li key={i} className={styles.feedbackLiNegative}>
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Tips / Roadmap next steps */}
              {resultsData.feedback.tips.length > 0 && (
                <div className={styles.tipsBox}>
                  <span className={styles.tipIcon}>💡</span>
                  <div>
                    <strong>Actionable Next Step:</strong>
                    <ul style={{ margin: "4px 0 0 16px", padding: 0 }}>
                      {resultsData.feedback.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Question by question breakdown */}
            <div className={styles.breakdownSection}>
              <h3 className={styles.reviewHeading}>📋 Question Breakdown</h3>
              <div className={styles.questionList}>
                {resultsData.answers.map((item, idx) => (
                  <div key={idx} className={styles.breakdownItem}>
                    <div className={styles.breakdownHeader}>
                      <span className={styles.qNumBadge}>Q{idx + 1}</span>
                      <span className={styles.breakdownQText}>{item.question}</span>
                      <span
                        className={`${styles.itemScoreBadge} ${
                          item.score >= 70
                            ? styles.badgeGood
                            : item.score >= 50
                            ? styles.badgeAvg
                            : styles.badgeLow
                        }`}
                      >
                        {item.score}%
                      </span>
                    </div>

                    <div className={styles.userResponseBox}>
                      <strong>Your Answer:</strong>{" "}
                      {item.skipped ? (
                        <em style={{ color: "#ef4444" }}>(Skipped question)</em>
                      ) : (
                        item.answer
                      )}
                    </div>

                    {item.matchedKeywords.length > 0 && (
                      <div className={styles.keywordsMatched}>
                        <span>Matched Concepts:</span>
                        {item.matchedKeywords.map((kw) => (
                          <span key={kw} className={styles.kwTagMatched}>
                            ✓ {kw}
                          </span>
                        ))}
                      </div>
                    )}

                    {item.missingKeywords.length > 0 && (
                      <div className={styles.keywordsMissing}>
                        <span>Missed Keywords:</span>
                        {item.missingKeywords.slice(0, 4).map((kw) => (
                          <span key={kw} className={styles.kwTagMissing}>
                            ✗ {kw}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Results Action Buttons */}
            <div className={styles.resultActions}>
              <button
                type="button"
                className={styles.dashboardReturnBtn}
                onClick={() => navigate("dashboard")}
              >
                ← Return to Dashboard
              </button>
              <button
                type="button"
                className={styles.retakeBtn}
                onClick={() => {
                  setStage("setup");
                }}
              >
                🔄 Retake Another Round
              </button>
              <button
                type="button"
                className={styles.roadmapBtn}
                onClick={() => navigate("roadmap")}
              >
                🗺️ View Improvement Roadmap →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

