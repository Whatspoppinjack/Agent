import './App.css'
import { useState, useEffect } from 'react'

function App() {
  const [contracts, setContracts] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchContracts()
  }, [])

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
    <div className="container">
      <h1>Government Contracts Platform</h1>
      <button onClick={fetchContracts} disabled={loading}>
        {loading ? 'Loading...' : 'Refresh Contracts'}
      </button>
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
  )
}

export default App
