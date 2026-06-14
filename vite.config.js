import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The React app only ever talks to /api/* — Vite proxies those calls to the
// local Express server so the Suno API key never reaches the browser.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5191,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8787',
        changeOrigin: true,
      },
    },
  },
});
