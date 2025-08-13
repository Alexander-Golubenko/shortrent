
// Docker production configuration

import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  if (mode === 'development') {
    return {
      plugins: [react()],
      server: {
        host: '0.0.0.0',
        port: 3000,
        open: false,
        proxy: {
          '/api':   { target: 'http://backend:8000', changeOrigin: false, secure: false, rewrite: p => p.replace(/^\/api/, '') },
          '/media': { target: 'http://backend:8000', changeOrigin: true,  secure: false },
          '/static':{ target: 'http://backend:8000', changeOrigin: true,  secure: false },
        },
      },
    }
  }
  // production: Nginx
  return { plugins: [react()] }
})