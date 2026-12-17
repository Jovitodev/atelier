import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { prepararBanco } from './db.js'
import { ativarOndaDeToque } from './fundo.jsx'

ativarOndaDeToque()
import { iniciarSincronizacao } from './sync.js'

prepararBanco().finally(() => {
  iniciarSincronizacao()
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
