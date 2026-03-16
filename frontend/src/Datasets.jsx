import React, { useState, useEffect } from 'react'
import './Datasets.css'

function Datasets() {
  const [datasets, setDatasets] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [totalCount, setTotalCount] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    // Fetch with default search to populate data
    fetchDatasets('government', true)
  }, [])

  const fetchDatasets = async (query = '', isInitial = false) => {
    setLoading(true)
    setError('')
    try {
      const searchParam = query ? `&q=${encodeURIComponent(query)}` : ''
      // Call the backend proxy instead of direct API
      const url = `http://localhost:5000/api/datasets/search?rows=50${searchParam}`
      
      console.log('Fetching from:', url)
      
      const response = await fetch(url)
      const data = await response.json()
      
      console.log('Response:', data)
      
      if (data.success && data.result) {
        setDatasets(data.result.results || [])
        setTotalCount(data.result.count || 0)
      } else {
        setError('Unable to load datasets. Please try again.')
        setDatasets([])
      }
    } catch (error) {
      console.error('Error fetching datasets:', error)
      setError(`Error: ${error.message}`)
      setDatasets([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) {
      fetchDatasets(search)
    } else {
      fetchDatasets('government')
    }
  }

  return (
    <div className="datasets-container">
      <div className="datasets-header">
        <h1>📊 Federal Government Data Points</h1>
        <p>Access thousands of government datasets from data.gov</p>
      </div>

      <form onSubmit={handleSearch} className="search-form">
        <input
          type="text"
          placeholder="Search datasets (e.g., contracts, education, health)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-btn">
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      <div className="stats">
        <p>📈 Total Available Datasets: <strong>{totalCount.toLocaleString()}</strong></p>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="quick-search">
        <span>Popular searches:</span>
        {['contracts', 'education', 'environment', 'health', 'transportation', 'energy'].map((topic) => (
          <button 
            key={topic}
            className="quick-btn"
            onClick={() => {
              setSearch(topic)
              fetchDatasets(topic)
            }}
          >
            {topic}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading datasets...</p>
        </div>
      ) : (
        <div className="datasets-grid">
          {datasets.length === 0 ? (
            <div className="no-results">
              <p>🔍 No datasets found. Try a different search or click the popular searches above!</p>
            </div>
          ) : (
            datasets.map((dataset) => (
              <div key={dataset.id} className="dataset-card">
                <div className="dataset-header">
                  <h3>{dataset.title || dataset.name}</h3>
                  {dataset.organization && (
                    <span className="org-badge">{dataset.organization.title}</span>
                  )}
                </div>
                
                <p className="description">
                  {dataset.notes?.substring(0, 150) || 'No description available'}
                  {dataset.notes && dataset.notes.length > 150 ? '...' : ''}
                </p>

                <div className="dataset-meta">
                  {dataset.tags && dataset.tags.length > 0 && (
                    <div className="tags">
                      {dataset.tags.slice(0, 3).map((tag) => (
                        <span key={tag.id} className="tag">
                          {tag.name}
                        </span>
                      ))}
                      {dataset.tags.length > 3 && (
                        <span className="tag-more">+{dataset.tags.length - 3} more</span>
                      )}
                    </div>
                  )}
                </div>

                <div className="dataset-info">
                  {dataset.resources && (
                    <span className="info-item">
                      📦 {dataset.resources.length} Resources
                    </span>
                  )}
                  {dataset.author && (
                    <span className="info-item">✍️ {dataset.author}</span>
                  )}
                </div>

                <div className="dataset-actions">
                  <a 
                    href={`https://catalog.data.gov/dataset/${dataset.name}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-view"
                  >
                    View on data.gov →
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className="api-info">
        <h3>💡 API Integration Ready</h3>
        <p>These datasets can be integrated into your platform using:</p>
        <ul>
          <li><strong>data.gov CKAN API:</strong> https://catalog.data.gov/api/3/action/</li>
          <li><strong>Direct CSV/JSON downloads</strong> from each dataset</li>
          <li><strong>Agency-specific APIs</strong> linked in dataset details</li>
        </ul>
      </div>
    </div>
  )
}

export default Datasets
