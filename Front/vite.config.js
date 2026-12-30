import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  // En développement, l'API Spring Boot tourne à côté sur le port 8081
  server: {
    host: '0.0.0.0',
    port: 8080,
    allowedHosts: [process.env.RAILWAY_PUBLIC_DOMAIN].filter(Boolean),
    proxy: { '/api': { target: 'http://localhost:8081', ws: true } },
  },
})
