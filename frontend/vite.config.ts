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
      // Include the versioned brand assets in the shell cache key, without old icon files.
      const icons = existsSync('dist/icons') ? readdirSync('dist/icons').filter(name => name.startsWith('bimi-monogram-') || name === 'bimi-monogram.svg').map(name => './icons/' + name) : []
      const files = ['./index.html', ...assets, ...icons]
      if (existsSync('dist/manifest.json')) files.push('./manifest.json')
      // Food illustrations are requested only when a food view is opened.
      const initialFiles = files.filter(file => !/\/assets\/(fridge|extra|recipes|home-recipes|wrap-recipes|grain-recipes|full-meals|world-recipes)-[^/]+\.webp$/.test(file))
      const template = readFileSync('sw.js', 'utf8')
      const id = createHash('sha256').update(template).update(files.map(file => readFileSync('dist/' + file)).join('')).digest('hex').slice(0, 16)
      writeFileSync('dist/sw.js', template.replace('__BUILD_ID__', id).replace('__PRECACHE__', JSON.stringify(initialFiles)))
    }
  }}],
  server: { proxy: { '/api': { target: 'http://127.0.0.1:8000', rewrite: path => path.replace(/^\/api/, '') } } },
})

