import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { detectPrerendered } from './lib/prerendered'

const root = document.getElementById('root')!
detectPrerendered(root)

// createRoot, not hydrateRoot: the page depends on the screen size, the motion
// setting and today's date, so the pre-rendered HTML cannot match exactly. React
// replaces it in one step, which is not visible.
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
