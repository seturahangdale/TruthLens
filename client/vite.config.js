import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy /api/* to the Express backend during development
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
    },
  },
})
