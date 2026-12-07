import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api';

const AppContext = createContext(null);

function sessionsStorageKey(userId) {
  return userId ? `prepai_sessions_${userId}` : null;
}

function loadStoredUser() {
  try {
    // Purge legacy global keys that were shared across sessions
    localStorage.removeItem('prepai_sessions');
    localStorage.removeItem('prepai_completed_milestones');

    const raw = localStorage.getItem('prepai_user');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Reject legacy hardcoded placeholder accounts
    if (
      !parsed ||
      !parsed.id ||
      parsed.id === 'user_default' ||
      parsed.id === 'default_user' ||
      parsed.email === 'akshay@prepai.dev'
    ) {
      localStorage.removeItem('prepai_user');
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function loadUserSessions(userId) {
  const key = sessionsStorageKey(userId);
  if (!key) return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/* ─── Deterministic Calculations (Zero Math.random, Zero Fake Data) ─── */
function computeStreak(sessions) {
  if (!sessions || sessions.length === 0) return 0;
  const dayKeys = new Set(
    sessions.map((s) => {
      const d = new Date(s.timestamp || Date.now());
      return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    })
  );
  return dayKeys.size;
}

function computeRank(avgScore, totalSessions) {
  if (!totalSessions || totalSessions === 0) return 'Unranked';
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
  topics.forEach((t) => {
    map[t] = { total: 0, count: 0 };
  });

  sessions.forEach((s) => {
    if (map[s.topic]) {
      map[s.topic].total += s.score;
      map[s.topic].count++;
    }
  });

  return topics.map((topic) => {
    const d = map[topic];
    return {
      topic,
      score: d.count > 0 ? Math.round(d.total / d.count) : null,
      sessions: d.count,
    };
  });
}

export function AppProvider({ children }) {
  const [user, setUserState] = useState(() => loadStoredUser());
  const [sessions, setSessions] = useState(() => {
    const u = loadStoredUser();
    return u ? loadUserSessions(u.id) : [];
  });
  const [page, setPage] = useState(() => (loadStoredUser() ? 'dashboard' : 'login'));
  const [pageProps, setPageProps] = useState({});
  const [dbConnected, setDbConnected] = useState(false);
  const [interviewInProgress, setInterviewInProgress] = useState(false);

  const logout = useCallback(() => {
    setUserState((prev) => {
      if (prev?.id) {
        try {
          localStorage.removeItem(sessionsStorageKey(prev.id));
          localStorage.removeItem(`prepai_completed_milestones_${prev.id}`);
        } catch {
          // ignore storage errors
        }
      }
      return null;
    });
    try {
      localStorage.removeItem('prepai_user');
    } catch {
      // ignore storage errors
    }
    setSessions([]);
    setInterviewInProgress(false);
    setPage('login');
    setPageProps({});
  }, []);

  // Verify user & sync sessions with SQLite DB on mount and user change
  useEffect(() => {
    let cancelled = false;

    async function initDbSync() {
      const health = await api.health();
      if (cancelled) return;

      if (health && health.status === 'ok') {
        setDbConnected(true);
        if (user?.id) {
          // Verify that the stored user still exists in the database
          const userCheck = await api.getUser(user.id);
          if (cancelled) return;

          if (userCheck && userCheck.status === 404) {
            // User was deleted/wiped from database — force clean sign-out
            logout();
            return;
          }

          if (userCheck && userCheck.success && userCheck.user) {
            setUserState(userCheck.user);
          }

          const res = await api.getSessions(user.id);
          if (!cancelled && res && res.success && Array.isArray(res.sessions)) {
            setSessions(res.sessions);
          }
        }
      } else {
        setDbConnected(false);
      }
    }

    initDbSync();
    return () => {
      cancelled = true;
    };
  }, [user?.id, logout]);

  useEffect(() => {
    try {
      if (user) localStorage.setItem('prepai_user', JSON.stringify(user));
      else localStorage.removeItem('prepai_user');
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  useEffect(() => {
    if (!user?.id) return;
    const key = sessionsStorageKey(user.id);
    if (!key) return;
    try {
      localStorage.setItem(key, JSON.stringify(sessions));
    } catch (e) {
      console.error(e);
    }
  }, [sessions, user?.id]);

  /* ─── Navigation & Auth Actions ─────────────────────────────────── */
  const navigate = (newPage, props = {}) => {
    if (!user && newPage !== 'login') {
      setPage('login');
      setPageProps({});
      return;
    }
    setPage(newPage);
    setPageProps(props);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const register = async (formData) => {
    const res = await api.register(formData);
    if (res && res.success && res.user) {
      setDbConnected(true);
      setUserState(res.user);
      setSessions([]);
      setPage('dashboard');
      setPageProps({});
      return { success: true };
    }
    if (res && res.offline) {
      // Offline fallback creates an isolated local user
      const localUser = {
        id: `local_${Date.now()}`,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        role: formData.role || 'Software Engineer',
        targetCompany: formData.targetCompany || 'Top Tech',
        experience: formData.experience || 'Placement Preparation',
      };
      setUserState(localUser);
      setSessions([]);
      setPage('dashboard');
      setPageProps({});
      return { success: true };
    }
    return { success: false, error: res?.error || 'Could not create account' };
  };

  const login = async (credentials) => {
    const res = await api.login(credentials);
    if (res && res.success && res.user) {
      setDbConnected(true);
      setUserState(res.user);
      const sessRes = await api.getSessions(res.user.id);
      setSessions(sessRes?.sessions || []);
      setPage('dashboard');
      setPageProps({});
      return { success: true };
    }
    if (res && res.offline) {
      return {
        success: false,
        error: 'Database server is offline. Start the server with "npm run dev" to sign in.',
      };
    }
    return { success: false, error: res?.error || 'Invalid email or password' };
  };

  const loginAsGuest = async () => {
    const res = await api.guestLogin();
    if (res && res.success && res.user) {
      setDbConnected(true);
      setUserState(res.user);
      setSessions([]);
      setPage('dashboard');
      setPageProps({});
      return { success: true };
    }
    // Offline guest fallback
    const guestUser = {
      id: `guest_local_${Date.now()}`,
      name: 'Guest Candidate',
      email: `guest_${Date.now()}@prepai.local`,
      role: 'Software Engineer',
      targetCompany: 'Top Tech',
      experience: 'Placement Preparation',
      isGuest: true,
    };
    setUserState(guestUser);
    setSessions([]);
    setPage('dashboard');
    setPageProps({});
    return { success: true };
  };

  const updateUser = async (updates) => {
    if (!user) return { success: false, error: 'Not signed in' };
    const updated = { ...user, ...updates };
    const res = await api.updateProfile(updated);
    if (res && res.success && res.user) {
      setUserState(res.user);
      return { success: true };
    }
    if (res && res.offline) {
      setUserState(updated);
      return { success: true };
    }
    return { success: false, error: res?.error || 'Failed to update profile' };
  };

  const addSession = async (session) => {
    if (!user?.id) return;
    setSessions((prev) => [session, ...prev]);
    await api.saveSession(session, user.id);
  };

  const clearSessions = async () => {
    if (!user?.id) return;
    setSessions([]);
    try {
      localStorage.removeItem(sessionsStorageKey(user.id));
    } catch {
      // ignore
    }
    await api.clearSessions(user.id);
  };

  /* ─── Computed Stats (Real User Data Only) ───────────────────────── */
  const totalSessions = sessions.length;
  const avgScore =
    totalSessions > 0
      ? Math.round(sessions.reduce((s, sess) => s + sess.score, 0) / totalSessions)
      : 0;
  const streak = computeStreak(sessions);
  const rank = computeRank(avgScore, totalSessions);
  const topicScores = computeTopicScores(sessions);

  const weaknesses = topicScores
    .filter((t) => t.sessions > 0 && t.score !== null && t.score < 72)
    .map((t) => {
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
        dbConnected,
        interviewInProgress,
        setInterviewInProgress,
        stats: { totalSessions, avgScore, streak, rank },
        topicScores,
        weaknesses,
        latestSession,
        scoreHistory,
        navigate,
        register,
        login,
        loginAsGuest,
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

// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(AppContext);
