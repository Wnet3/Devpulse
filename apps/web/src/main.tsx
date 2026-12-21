import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './shared/design/index.css'
import App from './App.tsx'
import { getAccessToken } from './modules/auth'
import { startTelemetry } from './modules/telemetry'
import { startRouter } from './shared/router'

startRouter()
startTelemetry({ getToken: getAccessToken })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
