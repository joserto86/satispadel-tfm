import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { API_BASE_URL } = loadEnv(mode, process.cwd(), '')

  return {
    define: {
      'import.meta.env.API_BASE_URL': JSON.stringify(API_BASE_URL ?? ''),
    },
    plugins: [react(), tailwindcss()],
  }
})
