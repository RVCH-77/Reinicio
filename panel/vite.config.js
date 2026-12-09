import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// En desarrollo, /api y /uploads se mandan a la API (puerto 4000)
const API = 'http://localhost:4001'

export default defineConfig({
  plugins: [react()],
  // Compilado, el panel vive en /panel/ dentro de la API
  base: '/panel/',
  server: {
    port: 5174,
    proxy: { '/api': API, '/uploads': API },
  },
  preview: {
    port: 4174,
    proxy: { '/api': API, '/uploads': API },
  },
})
