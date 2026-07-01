import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './layouts/AppLayout.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { Login } from './pages/Login.jsx';
import { Register } from './pages/Register.jsx';
import { ForgotPassword } from './pages/ForgotPassword.jsx';
import { ResetPassword } from './pages/ResetPassword.jsx';
import { VerifyEmail } from './pages/VerifyEmail.jsx';
import { Dashboard } from './pages/Dashboard.jsx';
import { Projects } from './pages/Projects.jsx';
import { ProjectDetails } from './pages/ProjectDetails.jsx';
import { Proxy } from './pages/Proxy.jsx';
import { Repeater } from './pages/Repeater.jsx';
import { Decoder } from './pages/Decoder.jsx';
import { Scanner } from './pages/Scanner.jsx';
import { Intruder } from './pages/Intruder.jsx';
import { Reports } from './pages/Reports.jsx';
import { Settings } from './pages/Settings.jsx';
import { Profile } from './pages/Profile.jsx';
import { SearchPage } from './pages/SearchPage.jsx';
import { Notifications } from './pages/Notifications.jsx';
import { Logger } from './pages/Logger.jsx';
import { Scope } from './pages/Scope.jsx';
import { SiteMap } from './pages/SiteMap.jsx';
import { Collections } from './pages/Collections.jsx';

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="grid min-h-screen place-items-center text-slate-300">Loading Inspectra...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />
      <Route element={<Protected><AppLayout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:id" element={<ProjectDetails />} />
        <Route path="/proxy" element={<Proxy />} />
        <Route path="/repeater" element={<Repeater />} />
        <Route path="/decoder" element={<Decoder />} />
        <Route path="/scanner" element={<Scanner />} />
        <Route path="/intruder" element={<Intruder />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/logger" element={<Logger />} />
        <Route path="/scope" element={<Scope />} />
        <Route path="/sitemap" element={<SiteMap />} />
        <Route path="/collections" element={<Collections />} />
        <Route path="/search" element={<SearchPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
