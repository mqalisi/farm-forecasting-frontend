import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // Add these for better HMR (Hot Module Replacement)
    hmr: {
      overlay: true
    },
    watch: {
      usePolling: true
    }
  },
  // Force clear cache in development
  optimizeDeps: {
    force: true
  }
});
