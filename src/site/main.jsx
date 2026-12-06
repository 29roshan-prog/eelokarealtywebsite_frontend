import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ToastProvider } from '../shared/Toast.jsx';
import { AppProvider } from './context/AppContext.jsx';
import App from './App.jsx';
import '../shared/base.css';
import './styles/site.css';

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AppProvider>
            <App />
          </AppProvider>
        </ToastProvider>
      </MotionConfig>
    </BrowserRouter>
,
);
