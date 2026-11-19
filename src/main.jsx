import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { BrandProvider } from './context/BrandContext.jsx'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HelmetProvider>
      <BrandProvider>
        <App />
      </BrandProvider>
    </HelmetProvider>
  </StrictMode>,
)
