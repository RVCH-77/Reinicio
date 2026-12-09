import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En desarrollo, /api y /uploads se mandan a la API (puerto 4000)
const API = 'http://localhost:4001'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': API, '/uploads': API },
  },
  preview: {
    proxy: { '/api': API, '/uploads': API },
  },
})
