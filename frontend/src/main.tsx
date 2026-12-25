import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js', { updateViaCache: 'none' })
      .then(registration => registration.update())
      .catch(console.warn)
  })
  // Never silently reload an open form or discard a pending household edit.
  // Notify only when an existing worker is replaced, not on first install.
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      window.dispatchEvent(new Event('bimi-update-ready'))
    })
  }
}

// External font is optional and never blocks the initial interface.
const font = document.createElement('link')
font.rel = 'stylesheet'; font.media = 'print'; font.onload = () => { font.media = 'all' }; font.href = 'https://fonts.googleapis.com/css2?family=Golos+Text:wght@400;500;600&display=swap'; document.head.append(font)
