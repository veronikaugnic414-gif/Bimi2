import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), {name: 'copy-pwa', closeBundle() {
    mkdirSync('dist', { recursive: true })
    for (const file of ['icons','manifest.json']) if (existsSync(file)) cpSync(file, 'dist/'+file, {recursive: true})
    if (existsSync('sw.js')) {
      const assets = readdirSync('dist/assets').map(name => './assets/' + name)
      const files = ['./index.html', ...assets]
      if (existsSync('dist/manifest.json')) files.push('./manifest.json')
      const template = readFileSync('sw.js', 'utf8')
      const id = createHash('sha256').update(template).update(files.map(file => readFileSync('dist/' + file)).join('')).digest('hex').slice(0, 16)
      writeFileSync('dist/sw.js', template.replace('__BUILD_ID__', id).replace('__PRECACHE__', JSON.stringify(files)))
    }
  }}],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', rewrite: path => path.replace(/^\/api/, '') } } },
})
