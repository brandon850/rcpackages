import React from 'react'
import ReactDOM from 'react-dom/client'
import { ProposalProvider } from './context/ProposalContext.jsx'
import ProposalPage from './pages/ProposalPage.jsx'
import './styles/proposal.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ProposalProvider>
      <ProposalPage />
    </ProposalProvider>
  </React.StrictMode>
)
