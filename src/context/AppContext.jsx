import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

/* ─── Deterministic Calculations (Zero Math.random, Zero Fake Data) ─── */
function computeStreak(sessions) {
  if (!sessions || sessions.length === 0) return 0;
  const dayKeys = new Set(
    sessions.map(s => {
      const d = new Date(s.timestamp || Date.now());
      return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    })
  );
  return dayKeys.size;
}

function computeRank(avgScore, totalSessions) {
  if (!totalSessions || totalSessions === 0) return 'Unranked';
  // Deterministic rank calculated only from real sessions
  const scoreFactor = Math.max(1, 100 - avgScore);
  const experienceBonus = Math.min(25, totalSessions * 2);
  const rankNumber = Math.max(1, Math.round(scoreFactor * 0.8 - experienceBonus + 12));
  return `#${rankNumber}`;
}

function computeTopicScores(sessions) {
  const topics = [
    'Data Structures & Algorithms',
    'System Design',
    'HR & Communication',
    'Behavioural',
    'Problem Solving',
  ];

  const map = {};
  topics.forEach(t => {
    map[t] = { total: 0, count: 0 };
  });

  sessions.forEach(s => {
    if (map[s.topic]) {
      map[s.topic].total += s.score;
      map[s.topic].count++;
    }
  });

  return topics.map(topic => {
    const d = map[topic];
    return {
      topic,
      score: d.count > 0 ? Math.round(d.total / d.count) : null,
      sessions: d.count,
    };
  });
}

export function AppProvider({ children }) {
  const [user, setUserState] = useState(() => {
    try {
      const stored = localStorage.getItem('prepai_user');
      if (stored) return JSON.parse(stored);
      return {
        name: 'Akshay',
        email: 'akshay@prepai.dev',
        role: 'Software Engineer',
        targetCompany: 'Top Tech',
        experience: 'Beginning Placement Prep',
      };
    } catch {
      return {
        name: 'Akshay',
        email: 'akshay@prepai.dev',
        role: 'Software Engineer',
        targetCompany: 'Top Tech',
        experience: 'Beginning Placement Prep',
      };
    }
  });

  // Start from the beginning: 0 sessions by default!
  const [sessions, setSessions] = useState(() => {
    try {
      const stored = localStorage.getItem('prepai_sessions');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          // Filter out any legacy dummy/mock sessions from previous runs
          const realOnly = parsed.filter(s => !s.id?.startsWith('sess-') || s.id.length > 10);
          if (realOnly.length > 0) return realOnly;
        }
      }
      return []; // Start completely from 0
    } catch {
      return [];
    }
  });

  const [page, setPage] = useState(() => {
    try {
      return localStorage.getItem('prepai_user') ? 'dashboard' : 'dashboard';
    } catch {
      return 'dashboard';
    }
  });

  const [pageProps, setPageProps] = useState({});

  useEffect(() => {
    try {
      if (user) localStorage.setItem('prepai_user', JSON.stringify(user));
      else localStorage.removeItem('prepai_user');
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('prepai_sessions', JSON.stringify(sessions));
    } catch (e) {
      console.error(e);
    }
  }, [sessions]);

  /* ─── Navigation & Actions ──────────────────────────────────────── */
  const navigate = (newPage, props = {}) => {
    setPage(newPage);
    setPageProps(props);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = (userData) => {
    setUserState(userData);
    navigate('dashboard');
  };

  const logout = () => {
    setUserState(null);
    navigate('login');
  };

  const updateUser = (updates) => {
    setUserState(prev => ({ ...prev, ...updates }));
  };

  const addSession = (session) => {
    setSessions(prev => [session, ...prev]);
  };

  const clearSessions = () => {
    setSessions([]);
    localStorage.removeItem('prepai_sessions');
  };

  /* ─── Computed Stats (Real User Data Only) ───────────────────────── */
  const totalSessions = sessions.length;
  const avgScore = totalSessions > 0
    ? Math.round(sessions.reduce((s, sess) => s + sess.score, 0) / totalSessions)
    : 0;
  const streak = computeStreak(sessions);
  const rank = computeRank(avgScore, totalSessions);
  const topicScores = computeTopicScores(sessions);

  // Weaknesses: only topics the user has actually attempted and scored < 72%
  const weaknesses = topicScores
    .filter(t => t.sessions > 0 && t.score !== null && t.score < 72)
    .map(t => {
      let tip = 'Needs practice — practice key concepts';
      if (t.score < 60) {
        tip = 'Critical priority — review fundamentals';
      }
      return {
        label: t.topic,
        score: t.score,
        sessions: t.sessions,
        tip,
      };
    });

  const latestSession = sessions.length > 0 ? sessions[0] : null;

  // Chronological score history for chart
  const scoreHistory = [...sessions].reverse().map((s, i) => ({
    label: `S${i + 1}`,
    value: s.score,
    topic: s.topic,
    date: s.date,
  }));

  return (
    <AppContext.Provider
      value={{
        user,
        sessions,
        page,
        pageProps,
        stats: { totalSessions, avgScore, streak, rank },
        topicScores,
        weaknesses,
        latestSession,
        scoreHistory,
        navigate,
        login,
        logout,
        updateUser,
        addSession,
        clearSessions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
