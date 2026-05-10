import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/predict': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  build: {
    target: 'esnext', // Required for dynamic imports + firebase
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'framer': ['framer-motion'],
          'charts': ['recharts'],
          'leaflet': ['leaflet', 'react-leaflet'],
          'pdf': ['jspdf', 'html2canvas'],
          'firebase': ['firebase/app', 'firebase/auth'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
})
