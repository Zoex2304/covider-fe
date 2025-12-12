import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: true,                     // agar Vite bisa diakses dari luar localhost
    port: 3000,                     // samakan dengan tunnel Anda

    allowedHosts: ['autovoid.cyou', '*.autovoid.cyou'],  // SUBDOMAIN WILDCARD

    strictPort: true,               // hindari auto fallback ke port lain
    cors: true,
  },
})
