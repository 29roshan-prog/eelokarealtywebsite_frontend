import { Navigate, Route, Routes } from 'react-router-dom';
import { useAdmin } from './context.jsx';
import Shell from './components/Shell.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Approvals from './pages/Approvals.jsx';
import Properties from './pages/Properties.jsx';
import Leads from './pages/Leads.jsx';
import Sources from './pages/Sources.jsx';
import Listers from './pages/Listers.jsx';
import Settings from './pages/Settings.jsx';

export default function AdminApp() {
  const { token } = useAdmin();
  if (!token) return <Login />;
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/approvals" element={<Approvals />} />
        <Route path="/properties" element={<Properties />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/sources" element={<Sources />} />
        <Route path="/listers" element={<Listers />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Shell>
  );
}
