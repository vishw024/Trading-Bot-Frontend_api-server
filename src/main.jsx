import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { RiskProvider } from "./context/RiskContext";
// import { AuthProvider } from "./context/AuthContext";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* <AuthProvider> */}
      <RiskProvider>
        <App />
      </RiskProvider>
    {/* </AuthProvider> */}
  </StrictMode>,
)
