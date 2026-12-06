import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar, Footer, ScrollProgress, WhatsAppFab } from './components/Layout.jsx';
import CompareTray from './components/CompareTray.jsx';
import Home from './pages/Home.jsx';
import Search from './pages/Search.jsx';
import Property from './pages/Property.jsx';
import Compare from './pages/Compare.jsx';
import Insights from './pages/Insights.jsx';
import PostProperty from './pages/PostProperty.jsx';
import { Login, Register } from './pages/Auth.jsx';
import Account from './pages/Account.jsx';
import { Help, Legal, NotFound } from './pages/Info.jsx';

const TITLES = { '/': 'Eeloka Realty — Verified Properties in Bangalore', '/search': 'Search properties — Eeloka Realty', '/compare': 'Compare — Eeloka Realty', '/insights': 'Insights — Eeloka Realty',
  '/post-property': 'Post property FREE — Eeloka Realty', '/login': 'Sign in — Eeloka Realty', '/register': 'Create account — Eeloka Realty', '/help': 'Help — Eeloka Realty' };

export default function App() {
  const location = useLocation();
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0);
    const t = TITLES[location.pathname];
    if (t) document.title = t;
  }, [location.pathname]);
  const isProperty = location.pathname.startsWith('/property/');
  return (
    <>
      <ScrollProgress />
      <Navbar />
      {/* Enter-only page transition: the new page mounts immediately (never waits on the old one). */}
      <motion.main key={location.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/property/:id" element={<Property />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/insights" element={<Insights />} />
            <Route path="/post-property" element={<PostProperty />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/account" element={<Account />} />
            <Route path="/account/:tab" element={<Account />} />
            <Route path="/help" element={<Help />} />
            <Route path="/terms" element={<Legal kind="terms" />} />
            <Route path="/privacy" element={<Legal kind="privacy" />} />
            <Route path="/cookies" element={<Legal kind="cookies" />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </motion.main>
      <Footer />
      <CompareTray />
      {!isProperty && <WhatsAppFab />}
    </>
  );
}
