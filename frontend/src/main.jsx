
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import App from './App.jsx'
import Admin from './Admin.jsx'

const currentPath = window.location.pathname.replace(/\/+$/, '')
const Page = currentPath === '/admin' ? Admin : App

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
