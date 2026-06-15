import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'http://localhost:3000'

  return {
    plugins: [
      react(),
      {
        name: 'prototipo-inventario-spa-fallback',
        configureServer(server) {
          server.middlewares.use((req, _res, next) => {
            if (req.url === '/prototipo/inventario') {
              req.url = '/index.html'
            }
            next()
          })
        },
      },
    ],
    server: {
      port: 5174,
      proxy: {
        '/api': apiProxyTarget,
        '/uploads': apiProxyTarget,
        '/arquivos-s3': apiProxyTarget,
      },
    },
  }
})
