import express from 'express';

const router = express.Router();

// Proxy endpoint for data.gov datasets
// This avoids CORS issues by fetching from the backend
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q || 'government';
    const rows = req.query.rows || 50;
    
    // Build data.gov API URL
    const url = `https://catalog.data.gov/api/3/action/package_search?rows=${rows}&q=${encodeURIComponent(query)}`;
    
    console.log('Fetching datasets from:', url);
    
    // Fetch from data.gov
    const response = await fetch(url, {
      timeout: 10000
    });
    
    if (!response.ok) {
      throw new Error(`data.gov API returned ${response.status}`);
    }
    
    const data = await response.json();
    
    // Return the data with CORS headers already set by this backend
    res.json(data);
  } catch (error) {
    console.error('Error fetching datasets:', error);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

// Get dataset categories/facets
router.get('/facets', async (req, res) => {
  try {
    const url = `https://catalog.data.gov/api/3/action/package_search?rows=0`;
    
    const response = await fetch(url, {
      timeout: 10000
    });
    
    if (!response.ok) {
      throw new Error(`data.gov API returned ${response.status}`);
    }
    
    const data = await response.json();
    
    res.json({
      facets: data.result.facets || {},
      success: data.success
    });
  } catch (error) {
    console.error('Error fetching facets:', error);
    res.status(500).json({ 
      error: error.message,
      success: false
    });
  }
});

export default router;
