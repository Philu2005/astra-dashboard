import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
              return 'react-vendor'
            }
            if (id.includes('lucide-react')) {
              return 'icons-vendor'
            }
            if (id.includes('recharts')) {
              return 'charts-vendor'
            }
            if (id.includes('country-flag-icons') || id.includes('flag-icons')) {
              return 'flags-vendor'
            }
          }

          if (id.includes(`${path.sep}src${path.sep}pages${path.sep}server${path.sep}modules${path.sep}`)) {
            return 'server-modules-pages'
          }
          if (id.includes(`${path.sep}src${path.sep}pages${path.sep}server${path.sep}`)) {
            return 'server-pages'
          }
          if (id.includes(`${path.sep}src${path.sep}pages${path.sep}admin${path.sep}`)) {
            return 'admin-pages'
          }
          if (id.includes(`${path.sep}src${path.sep}pages${path.sep}`)) {
            return 'public-pages'
          }

          return undefined
        },
      },
    },
  },
  server: {
    proxy: {
      // Only proxy backend API routes – NOT /auth/callback which is a frontend route
      '/auth/me': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/exchange': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/logout': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/auth/discord': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
