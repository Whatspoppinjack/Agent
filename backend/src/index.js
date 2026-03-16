import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import contractRoutes from './routes/contracts.js';
import datasetRoutes from './routes/datasets.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/contracts';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// In-memory storage for demo
let contractsCache = [];

// Database Connection
mongoose.connect(MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 5000
})
  .then(() => console.log('✓ Connected to MongoDB'))
  .catch(err => {
    console.warn('⚠ MongoDB not available - running in demo mode');
    console.warn('  To enable: Set MONGODB_URI in .env or install MongoDB locally');
  });

// Routes
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'Backend API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

app.get('/api/stats', async (req, res) => {
  try {
    const total = 0; // Would count contracts if DB connected
    res.json({ 
      totalContracts: total,
      lastSync: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// API Routes
app.use('/api/contracts', contractRoutes);
app.use('/api/datasets', datasetRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Start Server
app.listen(PORT, () => {
  console.log(`✓ Backend server running on http://localhost:${PORT}`);
  console.log(`✓ API Health: http://localhost:${PORT}/api/health`);
  console.log(`✓ Contracts API: http://localhost:${PORT}/api/contracts`);
});
