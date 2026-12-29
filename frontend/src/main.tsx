import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './styles/globals.css'

// Auto-recover when Vite tries to preload an outdated chunk hash after a new Vercel deployment
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault()
  const guardKey = 'vite_preload_reload_at'
  const last = Number(sessionStorage.getItem(guardKey) || '0')
  if (Date.now() - last > 15_000) {
    sessionStorage.setItem(guardKey, String(Date.now()))
    window.location.reload()
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
