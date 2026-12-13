import { fileURLToPath, URL } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      // The API does not send CORS headers, so in dev the browser talks to /api on the Vite
      // server, which forwards to FastAPI (with the /api prefix removed).
      proxy: {
        '/api': {
          target: env.VITE_DEV_API_TARGET || 'http://localhost:8000',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
          // FastAPI scopes the refresh cookie to Path=/auth, but the browser reaches it at
          // /api/auth/*. Without this the browser stores the cookie and never sends it back.
          cookiePathRewrite: { '/auth': '/api/auth' },
        },
      },
    },
  }
})
