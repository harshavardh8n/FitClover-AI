import { useContext, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ActivityPage } from './components/AcitivityPage';
import { ActivityDetail } from './components/ActivityDetail';
import { CloverLogo } from './components/CloverLogo';
import { LoginPage } from './components/LoginPage';
import { logout as logoutAction, setCredentials } from './store/authSlice';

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
        <div className="flex min-h-screen items-center justify-center bg-background p-6">
          <Card className="w-full max-w-sm">
            <CardContent className="flex items-center justify-center gap-3 py-8 text-sm text-muted-foreground">
              <CloverLogo className="size-5 animate-pulse" />
              <span>Loading session...</span>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="min-h-screen bg-background">
          <header className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur">
            <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
              <Link
                to="/activities"
                className="flex items-center gap-2.5 font-semibold tracking-tight transition-opacity hover:opacity-85"
              >
                <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
                  <CloverLogo className="size-5" />
                </span>
                <span className="text-lg">FitClover</span>
              </Link>

              <div className="flex items-center gap-3">
                {tokenData?.email && (
                  <Badge variant="secondary" className="hidden sm:inline-flex font-normal">
                    {tokenData.email}
                  </Badge>
                )}
                <Button variant="outline" size="sm" onClick={handleLogout}>
                  <LogOut className="size-3.5" />
                  <span>Logout</span>
                </Button>
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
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
