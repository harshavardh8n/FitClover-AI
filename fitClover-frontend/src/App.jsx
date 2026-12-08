import { useContext, useEffect } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';
import { logout as logoutAction, setCredentials } from './store/authSlice';
import { ActivityPage } from './components/AcitivityPage';
import { ActivityDetail } from './components/ActivityDetail';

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
        <div className="login-screen">
          <div className="card login-card">
            <h1>FitClover</h1>
            <p className="muted">Track your workouts and get AI-powered fitness recommendations.</p>
            <button className="btn btn-primary" onClick={() => logIn()}>
              LOGIN
            </button>
          </div>
        </div>
      ) : !isAuthReady ? (
        <div className="login-screen">
          <div className="card">Loading session...</div>
        </div>
      ) : (
        <div className="app-shell">
          <header className="app-header">
            <Link to="/activities" className="brand">
              FitClover
            </Link>
            <div className="header-actions">
              {tokenData?.email && <span className="muted">{tokenData.email}</span>}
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
