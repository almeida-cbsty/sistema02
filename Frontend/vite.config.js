// vite.config.js (Sistema 01)
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174, // Porta do frontend do Sistema 01
    proxy: {
      '/api': {
        target: 'http://69.62.126.224:8087', // Backend Sistema 01
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
