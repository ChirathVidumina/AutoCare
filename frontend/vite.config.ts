import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // The browser calls http://localhost:5173/api/... and Vite forwards it to Spring Boot.
      // Same origin for the browser, so the session cookie works and no CORS is needed.
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
    },
  },
});
