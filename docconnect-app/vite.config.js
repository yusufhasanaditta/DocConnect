import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The API runs beside the dev server; start it with `npm run serve`.
// Without it the app falls back to sample data kept in the browser.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:5300' } },
})
