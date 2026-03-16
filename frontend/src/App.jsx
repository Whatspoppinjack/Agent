import './App.css'
import { useState, useEffect } from 'react'
import Datasets from './Datasets'

function App() {
  const [page, setPage] = useState('contracts')
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (page === 'contracts') {
      fetchContracts()
    }
  }, [page])

  const fetchContracts = async () => {
    setLoading(true)
    try {
      const response = await fetch('http://localhost:5000/api/contracts')
      const data = await response.json()
      setContracts(data.contracts || [])
    } catch (error) {
      console.error('Error fetching contracts:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-container">
          <h1 className="nav-title">🏛️ Government Data Portal</h1>
          <div className="nav-links">
            <button 
              className={`nav-btn ${page === 'contracts' ? 'active' : ''}`}
              onClick={() => setPage('contracts')}
            >
              📋 Contracts
            </button>
            <button 
              className={`nav-btn ${page === 'datasets' ? 'active' : ''}`}
              onClick={() => setPage('datasets')}
            >
              📊 Available Data
            </button>
          </div>
        </div>
      </nav>

      <div className="container">
        {page === 'contracts' ? (
          <div>
            <div className="page-header">
              <h2>Government Contracts</h2>
              <button onClick={fetchContracts} disabled={loading} className="refresh-btn">
                {loading ? 'Loading...' : '🔄 Refresh Contracts'}
              </button>
            </div>
            <div className="contracts-list">
              {contracts.length === 0 ? (
                <p>No contracts available yet. Check back soon!</p>
              ) : (
                contracts.map(contract => (
                  <div key={contract.id} className="contract-card">
                    <h3>{contract.title}</h3>
                    <p>{contract.description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <Datasets />
        )}
      </div>
    </div>
  )
}

export default App
