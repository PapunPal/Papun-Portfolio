import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Proxy API and uploaded media to the local Express backend during development
// so HttpOnly admin session cookies operate on the same origin.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
