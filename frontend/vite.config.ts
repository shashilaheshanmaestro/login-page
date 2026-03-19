import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/pipeline/stream': {
        target: 'http://localhost:8083',
        ws: true,
      },
      '/pipeline': 'http://localhost:8083',
      '/classify': 'http://localhost:8083',
      '/agents': 'http://localhost:8083',
      '/customers': 'http://localhost:8083',
      '/health': 'http://localhost:8083',
    },
  },
})
