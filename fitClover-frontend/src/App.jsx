import { useContext, useEffect } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';
import { logout as logoutAction, setCredentials } from './store/authSlice';
import { ActivityPage } from './components/AcitivityPage';
import { ActivityDetail } from './components/ActivityDetail';
import { LoginPage } from './components/LoginPage';

function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();
  const storedToken = useSelector((state) => state.auth.token);

  useEffect(() => {
    if (token) {
      dispatch(setCredentials({ token, user: tokenData }));
    }
  }, [token, tokenData, dispatch]);

  const handleLogout = () => {
    dispatch(logoutAction());
    logOut();
  };

  const isAuthReady = Boolean(token && storedToken);

  return (
    <BrowserRouter>
      {!token ? (
        <LoginPage onLogin={() => logIn()} />
      ) : !isAuthReady ? (
        <div className="login-screen">
          <div className="card">Loading session...</div>
        </div>
      ) : (
        <div className="app-shell">
          <header className="app-header">
            <Link to="/activities" className="brand">
              <span className="clover-mark" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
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
              </span>
              <span>FitClover</span>
            </Link>
            <div className="header-actions">
              {tokenData?.email && <span className="user-chip">{tokenData.email}</span>}
              <button className="btn btn-secondary" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </header>

          <main className="app-main">
            <Routes>
              <Route path="/" element={<Navigate to="/activities" replace />} />
              <Route path="/activities" element={<ActivityPage />} />
              <Route path="/activities/:id" element={<ActivityDetail />} />
              <Route path="*" element={<Navigate to="/activities" replace />} />
            </Routes>
          </main>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
