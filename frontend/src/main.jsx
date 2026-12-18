import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import axios from "axios"
import { mockAdapter } from "./mock/mockApi"
import { BrowserRouter } from "react-router-dom"
import ScrollToTop from './components/ScrollToTop/scrollToTop.jsx'

// Sunucu adresi tanımlı değilse site yerel verilerle çalışır (src/mock).
if (!import.meta.env.VITE_API_URL) {
  axios.defaults.adapter = mockAdapter
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      <ScrollToTop />
    </BrowserRouter>
  </StrictMode>,
)
