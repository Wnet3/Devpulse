import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './shared/design/index.css'
import App from './App.tsx'
import { startRouter } from './shared/router'

startRouter()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
