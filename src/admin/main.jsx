import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '../shared/Toast.jsx';
import { AdminProvider } from './context.jsx';
import AdminApp from './AdminApp.jsx';
import '../shared/base.css';
import './styles/admin.css';
import './styles/admin-extra.css';

createRoot(document.getElementById('root')).render(
    <BrowserRouter basename="/admin">
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AdminProvider>
            <AdminApp />
          </AdminProvider>
        </ToastProvider>
      </MotionConfig>
    </BrowserRouter>
,
);
