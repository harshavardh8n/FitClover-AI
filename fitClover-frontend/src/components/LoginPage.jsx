export const LoginPage = ({ onLogin }) => {
  return (
    <div className="login-page">
      <div className="login-bg-orb login-bg-orb-1" aria-hidden="true" />
      <div className="login-bg-orb login-bg-orb-2" aria-hidden="true" />

      <div className="login-container">
        <section className="login-hero">
          <div className="login-brand-pill">
            <span className="clover-mark" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <circle cx="9" cy="8.5" r="4.2" fill="currentColor" opacity="0.9" />
                <circle cx="15" cy="8.5" r="4.2" fill="currentColor" opacity="0.75" />
                <circle cx="9" cy="14.5" r="4.2" fill="currentColor" opacity="0.75" />
                <circle cx="15" cy="14.5" r="4.2" fill="currentColor" opacity="0.9" />
                <path
                  d="M12 15.5V21"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span>FitClover AI</span>
            <span className="pill-divider">•</span>
            <span className="pill-sub">Microservices Platform</span>
          </div>

          <h1 className="login-headline">
            Train Smarter.
            <br />
            <span className="headline-gradient">Coached by Gemini AI.</span>
          </h1>

          <p className="login-subtext">
            Log every run, lift, or ride in real time. Behind the scenes, an event-driven
            RabbitMQ &amp; Gemini AI pipeline analyzes your performance and crafts tailored
            recovery, pacing, and safety guidance.
          </p>

          <div className="preview-card">
            <div className="preview-header">
              <span className="badge badge-emerald">AI Insight Ready</span>
              <span className="preview-meta">Async · RabbitMQ → Gemini</span>
            </div>
            <div className="preview-metrics">
              <div className="preview-metric">
                <span className="stat-label">Session</span>
                <strong>5.2 km Run</strong>
              </div>
              <div className="preview-metric">
                <span className="stat-label">Duration</span>
                <strong>30 min</strong>
              </div>
              <div className="preview-metric">
                <span className="stat-label">Burn</span>
                <strong>320 kcal</strong>
              </div>
            </div>
            <p className="preview-quote">
              “Strong aerobic pace — keep cadence steady and add a 10-minute Zone 2 cooldown
              to accelerate recovery.”
            </p>
          </div>

          <div className="feature-pills">
            <span className="feature-pill">⚡ Non-Blocking Event Pipeline</span>
            <span className="feature-pill">🔐 OAuth2 PKCE + JWT</span>
            <span className="feature-pill">🧬 Personalized AI Plans</span>
          </div>
        </section>

        <section className="login-panel">
          <div className="card login-card-modern">
            <div className="login-emblem" aria-hidden="true">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none">
                <circle cx="9" cy="8.5" r="4.2" fill="currentColor" opacity="0.95" />
                <circle cx="15" cy="8.5" r="4.2" fill="currentColor" opacity="0.78" />
                <circle cx="9" cy="14.5" r="4.2" fill="currentColor" opacity="0.78" />
                <circle cx="15" cy="14.5" r="4.2" fill="currentColor" opacity="0.95" />
                <path
                  d="M12 15.5V21"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <div className="login-card-copy">
              <h2>Welcome to FitClover</h2>
              <p className="muted">
                Sign in with your Keycloak account to track workouts and view AI coaching
                insights.
              </p>
            </div>

            <button className="btn btn-primary btn-login-cta" onClick={onLogin}>
              <span>Continue with Keycloak</span>
              <span aria-hidden="true">→</span>
            </button>

            <p className="login-hint">
              New here? Click <strong>Register</strong> on the Keycloak screen to create an
              account in seconds.
            </p>

            <div className="login-security-foot">
              <span className="status-dot" aria-hidden="true" />
              <span>Protected by OAuth2 PKCE (S256) &amp; TLS</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
