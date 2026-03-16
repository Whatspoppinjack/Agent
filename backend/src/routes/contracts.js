import express from 'express';
import { Contract } from '../models/Contract.js';

const router = express.Router();

// In-memory cache for demo mode
let contractsCache = [
  {
    id: "SAM-2026-001",
    title: "Cloud Computing Infrastructure Services",
    description: "Seeking cloud hosting and infrastructure services for federal data center operations",
    agency: "Department of Defense",
    contractingOffice: "Pentagon, Arlington VA",
    deadline: "2026-04-30",
    amount: 5000000,
    status: "open",
    source: "SAM.gov",
    sourceUrl: "https://sam.gov/opp/SAM-2026-001",
    naics: ["518210"],
    setAsides: ["WOSB"]
  },
  {
    id: "SAM-2026-002",
    title: "Cybersecurity Assessment and Consulting",
    description: "Professional services for security assessment and penetration testing",
    agency: "Department of Homeland Security",
    contractingOffice: "DC Headquarters",
    deadline: "2026-05-15",
    amount: 2500000,
    status: "open",
    source: "SAM.gov",
    sourceUrl: "https://sam.gov/opp/SAM-2026-002",
    naics: ["541611"],
    setAsides: ["8A"]
  },
  {
    id: "SAM-2026-003",
    title: "Data Analytics Platform Development",
    description: "Custom software development for environmental data analytics",
    agency: "Environmental Protection Agency",
    contractingOffice: "EPA Region 1",
    deadline: "2026-06-01",
    amount: 3750000,
    status: "open",
    source: "SAM.gov",
    sourceUrl: "https://sam.gov/opp/SAM-2026-003",
    naics: ["541511"],
    setAsides: ["SDVOSB"]
  },
  {
    id: "SAM-2026-004",
    title: "IT Support and Network Management",
    description: "Managed IT services and network infrastructure support",
    agency: "National Science Foundation",
    contractingOffice: "Alexandria VA",
    deadline: "2026-05-30",
    amount: 4200000,
    status: "open",
    source: "SAM.gov",
    sourceUrl: "https://sam.gov/opp/SAM-2026-004",
    naics: ["541512"],
    setAsides: ["HUBZone"]
  },
  {
    id: "SAM-2026-005",
    title: "Training and Professional Development",
    description: "Federal workforce training in emerging technologies",
    agency: "General Services Administration",
    contractingOffice: "Washington DC",
    deadline: "2026-04-15",
    amount: 1800000,
    status: "open",
    source: "SAM.gov",
    sourceUrl: "https://sam.gov/opp/SAM-2026-005",
    naics: ["611430"],
    setAsides: ["VOSB"]
  }
];

// GET all contracts with pagination
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let contracts;
    let total;
    
    try {
      // Try MongoDB first
      contracts = await Contract.find()
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });
      total = await Contract.countDocuments();
    } catch (error) {
      // Fallback to cache
      contracts = contractsCache.slice(skip, skip + limit);
      total = contractsCache.length;
    }

    res.json({
      contracts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single contract by ID
router.get('/:id', async (req, res) => {
  try {
    let contract;
    
    try {
      contract = await Contract.findOne({ id: req.params.id });
    } catch (error) {
      contract = contractsCache.find(c => c.id === req.params.id);
    }

    if (!contract) {
      return res.status(404).json({ error: 'Contract not found' });
    }
    res.json(contract);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST new contract
router.post('/', async (req, res) => {
  try {
    // Add to cache first
    contractsCache.push(req.body);
    
    try {
      // Try to save to MongoDB
      const contract = new Contract(req.body);
      await contract.save();
      res.status(201).json(contract);
    } catch (error) {
      // If MongoDB fails, just return from cache
      res.status(201).json(req.body);
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update contract
router.put('/:id', async (req, res) => {
  try {
    const updatedData = { ...req.body, updatedAt: new Date() };
    
    // Update cache
    const cacheIndex = contractsCache.findIndex(c => c.id === req.params.id);
    if (cacheIndex > -1) {
      contractsCache[cacheIndex] = { ...contractsCache[cacheIndex], ...updatedData };
    }

    try {
      const contract = await Contract.findOneAndUpdate(
        { id: req.params.id },
        updatedData,
        { new: true }
      );
      if (!contract) {
        return res.status(404).json({ error: 'Contract not found' });
      }
      res.json(contract);
    } catch (error) {
      res.json(updatedData);
    }
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE contract
router.delete('/:id', async (req, res) => {
  try {
    // Remove from cache
    const cacheIndex = contractsCache.findIndex(c => c.id === req.params.id);
    if (cacheIndex > -1) {
      const deleted = contractsCache.splice(cacheIndex, 1)[0];
      
      try {
        await Contract.findOneAndDelete({ id: req.params.id });
      } catch (error) {
        // Ignore MongoDB errors
      }
      
      res.json({ message: 'Contract deleted', contract: deleted });
      return;
    }

    try {
      const contract = await Contract.findOneAndDelete({ id: req.params.id });
      if (!contract) {
        return res.status(404).json({ error: 'Contract not found' });
      }
      res.json({ message: 'Contract deleted', contract });
    } catch (error) {
      res.status(404).json({ error: 'Contract not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
