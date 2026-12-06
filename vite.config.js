import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// Two separate apps from one project:
//   /         → public website   (index.html)
//   /admin/   → admin panel      (admin/index.html) — not linked from the website
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'admin-spa-fallback',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (req.url && /^\/admin(\/(?!src|@)[^.]*)?$/.test(req.url.split('?')[0])) req.url = '/admin/index.html';
          next();
        });
      },
    },
  ],
  // Pre-bundle every library used by BOTH pages when the dev server starts.
  // Without this Vite discovers packages on first visit (especially /admin),
  // re-bundles mid-load and the page stays blank until a manual refresh.
  optimizeDeps: {
    entries: ['index.html', 'admin/index.html'],
    include: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime', 'react-router-dom', 'framer-motion'],
  },
  server: {
    port: 5173,
    warmup: { clientFiles: ['./src/site/main.jsx', './src/admin/main.jsx'] },
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, 'index.html'), admin: resolve(__dirname, 'admin/index.html') },
    },
  },
});
