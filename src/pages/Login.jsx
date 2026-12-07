import { useState } from "react";
import { useApp } from "../context/AppContext";
import styles from "./Login.module.css";

export default function Login() {
  const { login, register, loginAsGuest } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState({ name: false, email: false, password: false });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [infoMessage, setInfoMessage] = useState("");

  const handleChange = (e) => {
    setErrorMessage("");
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleFocus = (field) => setFocused((f) => ({ ...f, [field]: true }));
  const handleBlur = (field) => setFocused((f) => ({ ...f, [field]: false }));

  const switchMode = (signUpMode) => {
    setIsSignUp(signUpMode);
    setErrorMessage("");
    setInfoMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setInfoMessage("");

    const cleanEmail = form.email.trim();
    const cleanName = form.name.trim();

    if (!cleanEmail || !form.password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    if (isSignUp && !cleanName) {
      setErrorMessage("Please enter your full name to create an account.");
      return;
    }

    if (form.password.length < 6) {
      setErrorMessage("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    try {
      const result = isSignUp
        ? await register({
            name: cleanName,
            email: cleanEmail,
            password: form.password,
          })
        : await login({
            email: cleanEmail,
            password: form.password,
          });

      if (!result?.success) {
        setErrorMessage(result?.error || "Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setErrorMessage("");
    setInfoMessage("");
    setLoading(true);
    try {
      const result = await loginAsGuest();
      if (!result?.success) {
        setErrorMessage("Could not start a guest session. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setErrorMessage("");
    if (!form.email.trim()) {
      setErrorMessage("Enter your email address above first.");
    } else {
      setInfoMessage(`If an account exists for ${form.email.trim()}, reset instructions have been queued.`);
    }
  };

  return (
    <div className={styles.root}>
      {/* Fixed ambient background layer so orbs/particles never trigger scrollbars */}
      <div className={styles.bgLayer} aria-hidden="true">
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.orb3} />
        {Array.from({ length: 12 }).map((_, i) => (
          <span key={i} className={`${styles.particle} ${styles[`p${i + 1}`]}`} />
        ))}
      </div>

      <div className={styles.card}>
        {/* Left panel */}
        <div className={styles.panel}>
          <div className={styles.panelInner}>
            <div className={styles.logo}>
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
                <rect width="40" height="40" rx="12" fill="url(#logoGrad)" />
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
                  <linearGradient id="logoGrad" x1="0" y1="0" x2="40" y2="40">
                    <stop offset="0%" stopColor="#c9a84c" />
                    <stop offset="100%" stopColor="#8b6914" />
                  </linearGradient>
                </defs>
              </svg>
              <span className={styles.logoText}>PrepAI</span>
            </div>

            <h1 className={styles.panelHeading}>
              Ace Your <br />
              <span className={styles.highlight}>Dream Interview</span>
            </h1>

            <p className={styles.panelSub}>
              AI-powered mock interviews that pinpoint your gaps and guide your
              step-by-step improvement roadmap with zero guesswork.
            </p>

            <ul className={styles.features}>
              {[
                { icon: "🎯", text: "Personalized weakness analysis" },
                { icon: "🗺️", text: "Step-by-step improvement roadmap" },
                { icon: "🧠", text: "Adaptive interview question drills" },
                { icon: "📈", text: "Real-time performance tracking" },
              ].map(({ icon, text }) => (
                <li key={text} className={styles.featureItem}>
                  <span className={styles.featureIcon}>{icon}</span>
                  <span>{text}</span>
                </li>
              ))}
            </ul>

            <div className={styles.stats}>
              {[
                { val: "5 Tracks", label: "Core Topics" },
                { val: "3 Levels", label: "Difficulty" },
                { val: "100%", label: "Deterministic" },
              ].map(({ val, label }) => (
                <div key={label} className={styles.stat}>
                  <span className={styles.statVal}>{val}</span>
                  <span className={styles.statLabel}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel — form */}
        <div className={styles.formSide}>
          <div className={styles.formBox}>
            {/* Mode Switcher Tabs */}
            <div className={styles.modeTabs} role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={!isSignUp}
                className={`${styles.modeTab} ${!isSignUp ? styles.modeTabActive : ""}`}
                onClick={() => switchMode(false)}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isSignUp}
                className={`${styles.modeTab} ${isSignUp ? styles.modeTabActive : ""}`}
                onClick={() => switchMode(true)}
              >
                Create Account
              </button>
            </div>

            <div className={styles.formHeader}>
              <h2 className={styles.formTitle}>
                {isSignUp ? "Create your account" : "Welcome back"}
              </h2>
              <p className={styles.formSub}>
                {isSignUp
                  ? "Start fresh with your own isolated interview tracker"
                  : "Sign in with your email and password to resume"}
              </p>
            </div>

            {errorMessage && (
              <div className={styles.errorBanner} role="alert">
                {errorMessage}
              </div>
            )}

            {infoMessage && (
              <div className={styles.infoBanner}>
                {infoMessage}
              </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
              {isSignUp && (
                <div
                  className={`${styles.field} ${
                    focused.name || form.name ? styles.active : ""
                  }`}
                >
                  <label className={styles.label} htmlFor="name">
                    Full Name
                  </label>
                  <div className={styles.inputWrap}>
                    <svg
                      className={styles.inputIcon}
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={handleChange}
                      onFocus={() => handleFocus("name")}
                      onBlur={() => handleBlur("name")}
                      className={styles.input}
                      required={isSignUp}
                      autoComplete="name"
                    />
                  </div>
                </div>
              )}

              <div
                className={`${styles.field} ${
                  focused.email || form.email ? styles.active : ""
                }`}
              >
                <label className={styles.label} htmlFor="email">
                  Email address
                </label>
                <div className={styles.inputWrap}>
                  <svg
                    className={styles.inputIcon}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                    <polyline points="22,6 12,13 2,6" />
                  </svg>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    onFocus={() => handleFocus("email")}
                    onBlur={() => handleBlur("email")}
                    className={styles.input}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <div
                className={`${styles.field} ${
                  focused.password || form.password ? styles.active : ""
                }`}
              >
                <div className={styles.labelRow}>
                  <label className={styles.label} htmlFor="password">
                    Password
                  </label>
                  {!isSignUp && (
                    <button
                      type="button"
                      className={styles.forgot}
                      onClick={handleForgotPassword}
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className={styles.inputWrap}>
                  <svg
                    className={styles.inputIcon}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder={isSignUp ? "Min. 6 characters" : "Enter your password"}
                    value={form.password}
                    onChange={handleChange}
                    onFocus={() => handleFocus("password")}
                    onBlur={() => handleBlur("password")}
                    className={styles.input}
                    required
                    minLength={6}
                    autoComplete={isSignUp ? "new-password" : "current-password"}
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className={`${styles.submitBtn} ${loading ? styles.submitting : ""}`}
                disabled={loading}
              >
                {loading ? (
                  <span className={styles.spinner} />
                ) : (
                  <>
                    {isSignUp ? "Create Free Account" : "Sign In"}
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12" />
                      <polyline points="12 5 19 12 12 19" />
                    </svg>
                  </>
                )}
              </button>
            </form>

            <div className={styles.divider}>
              <span>or quick access</span>
            </div>

            <button
              className={styles.socialBtn}
              type="button"
              onClick={handleGuestLogin}
              disabled={loading}
            >
              <span>👤</span>
              Continue as Guest (New Empty Profile)
            </button>

            <p className={styles.signupPrompt}>
              {isSignUp ? "Already have an account? " : "New to PrepAI? "}
              <button
                type="button"
                className={styles.signupLink}
                onClick={() => switchMode(!isSignUp)}
              >
                {isSignUp ? "Sign In instead →" : "Create a free account →"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
