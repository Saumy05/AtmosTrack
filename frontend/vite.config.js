import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'AtmosTrack Atmospheric Intelligence',
        short_name: 'AtmosTrack',
        description: 'Advanced AI-powered atmospheric and climate research platform.',
        theme_color: '#0f172a',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/1163/1163661.png',
            sizes: '512x512',
            type: 'image/png'
          }
        ],
        display: 'standalone',
        background_color: '#0f172a'
      }
    })
  ],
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
