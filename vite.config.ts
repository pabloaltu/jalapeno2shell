import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // en développement, l'API du classement tourne à part : npm run server
    proxy: { '/api': 'http://localhost:8787' },
  },
})
