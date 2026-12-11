import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fredoka'
import '@fontsource-variable/figtree'
import './styles.css'
import './theme/blocks.theme.css'
import App from './App'
import { capturePrerender } from './cms/prerender'

// Vorab-HTML des Gateways merken, bevor React `#root` übernimmt.
capturePrerender()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
