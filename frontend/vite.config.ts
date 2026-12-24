import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cpSync, existsSync, mkdirSync } from 'node:fs'
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), {name: 'copy-pwa', closeBundle() {
    mkdirSync('dist', { recursive: true })
    for (const file of ['icons','manifest.json','sw.js']) if (existsSync(file)) cpSync(file, 'dist/'+file, {recursive: true})
  }}],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', rewrite: path => path.replace(/^\/api/, '') } } },
})
