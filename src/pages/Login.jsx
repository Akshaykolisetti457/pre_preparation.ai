import { useState } from "react";
import { useApp } from "../context/AppContext";
import styles from "./Login.module.css";

export default function Login() {
  const { login } = useApp();
  const [isSignUp, setIsSignUp] = useState(false);
  const [form, setForm] = useState({
    name: "Akshay",
    email: "akshay@prepai.dev",
    password: "password123",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState({ name: false, email: false, password: false });
  const [loading, setLoading] = useState(false);
  const [infoMessage, setInfoMessage] = useState("");

  const handleChange = (e) =>
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleFocus = (field) => setFocused((f) => ({ ...f, [field]: true }));
  const handleBlur = (field) => setFocused((f) => ({ ...f, [field]: false }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return;
    setLoading(true);
    setInfoMessage("");
    setTimeout(() => {
      setLoading(false);
      login({
        name: form.name || form.email.split("@")[0] || "Akshay",
        email: form.email,
        role: "Software Engineer",
        targetCompany: "Top Tech",
        experience: "2+ Years",
      });
    }, 700);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login({
        name: "Akshay Sharma",
        email: "akshay.sharma@gmail.com",
        role: "Full Stack Engineer",
        targetCompany: "Google",
        experience: "2+ Years",
        provider: "Google",
      });
    }, 500);
  };

  const handleLinkedInLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      login({
        name: "Akshay Sharma",
        email: "akshay.sharma@linkedin.com",
        role: "Software Development Engineer",
        targetCompany: "Microsoft",
        experience: "2+ Years",
        provider: "LinkedIn",
      });
    }, 500);
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!form.email) {
      setInfoMessage("Please enter your email above first.");
    } else {
      setInfoMessage(`Password reset link sent to ${form.email}!`);
    }
    setTimeout(() => setInfoMessage(""), 5000);
  };

  return (
    <div className={styles.root}>
      {/* Animated background orbs */}
      <div className={styles.orb1} />
      <div className={styles.orb2} />
      <div className={styles.orb3} />

      {/* Floating particles */}
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} className={`${styles.particle} ${styles[`p${i + 1}`]}`} />
      ))}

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
                { val: "50K+", label: "Interviews" },
                { val: "92%", label: "Success Rate" },
                { val: "4.9★", label: "Rating" },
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
            <div className={styles.formHeader}>
              <h2 className={styles.formTitle}>
                {isSignUp ? "Create an account" : "Welcome back"}
              </h2>
              <p className={styles.formSub}>
                {isSignUp
                  ? "Sign up to begin your AI interview training"
                  : "Sign in to continue your placement journey"}
              </p>
            </div>

            {/* Social buttons */}
            <div className={styles.socialRow}>
              <button
                className={styles.socialBtn}
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                <svg width="18" height="18" viewBox="0 0 18 18">
                  <path
                    d="M16.51 7.64H9v2.87h4.26c-.19 1.03-.77 1.9-1.64 2.48v2.06h2.66c1.55-1.43 2.45-3.54 2.45-6.04 0-.46-.04-.91-.12-1.37z"
                    fill="#4285F4"
                  />
                  <path
                    d="M9 17c2.16 0 3.97-.72 5.29-1.94l-2.66-2.06c-.72.48-1.64.77-2.63.77-2.02 0-3.73-1.36-4.34-3.2H1.9v2.08A8 8 0 0 0 9 17z"
                    fill="#34A853"
                  />
                  <path
                    d="M4.66 10.57A4.82 4.82 0 0 1 4.41 9c0-.55.09-1.08.25-1.57V5.35H1.9A8 8 0 0 0 1 9c0 1.29.31 2.51.9 3.65l2.76-2.08z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M9 3.58c1.14 0 2.16.39 2.96 1.16l2.22-2.22A8 8 0 0 0 9 1 8 8 0 0 0 1.9 5.35l2.76 2.08C5.27 5.69 6.98 3.58 9 3.58z"
                    fill="#EA4335"
                  />
                </svg>
                Continue with Google
              </button>
              <button
                className={styles.socialBtn}
                type="button"
                onClick={handleLinkedInLogin}
                disabled={loading}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                Continue with LinkedIn
              </button>
            </div>

            <div className={styles.divider}>
              <span>or {isSignUp ? "sign up" : "sign in"} with email</span>
            </div>

            {infoMessage && (
              <div className={styles.infoBanner}>
                {infoMessage}
              </div>
            )}

            <form className={styles.form} onSubmit={handleSubmit}>
              {/* Name field if sign up */}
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
                      placeholder="Akshay Sharma"
                      value={form.name}
                      onChange={handleChange}
                      onFocus={() => handleFocus("name")}
                      onBlur={() => handleBlur("name")}
                      className={styles.input}
                      required={isSignUp}
                    />
                  </div>
                </div>
              )}

              {/* Email */}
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

              {/* Password */}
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
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    onFocus={() => handleFocus("password")}
                    onBlur={() => handleBlur("password")}
                    className={styles.input}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className={styles.eyeBtn}
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label="Toggle password"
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

            <p className={styles.signupPrompt}>
              {isSignUp ? "Already have an account? " : "New to PrepAI? "}
              <button
                type="button"
                className={styles.signupLink}
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setInfoMessage("");
                }}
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
