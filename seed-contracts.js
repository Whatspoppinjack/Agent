#!/usr/bin/env node

import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';
const SAM_API_KEY = process.env.SAM_API_KEY;

if (!SAM_API_KEY) {
  console.error('❌ SAM_API_KEY not found in .env');
  console.error('Get a free key at: https://api.data.gov/');
  process.exit(1);
}

// Sample contracts as fallback
const sampleContracts = [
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

async function fetchFromSAM() {
  try {
    console.log('📡 Fetching from SAM.gov API...');
    
    // Using SAM.gov Opportunities API v1
    const response = await axios.get('https://api.sam.gov/opportunities/v1/search', {
      params: {
        api_key: SAM_API_KEY,
        limit: 10,
        status: 'active'
      },
      timeout: 10000
    });

    if (response.data && response.data.data && response.data.data.length > 0) {
      console.log(`✓ Retrieved ${response.data.data.length} opportunities from SAM.gov`);
      return response.data.data;
    } else {
      console.log('No opportunities found in response');
      return [];
    }
  } catch (error) {
    console.warn('⚠ SAM.gov API error:', error.response?.status, error.message);
    console.log('Using sample contracts instead...');
    return [];
  }
}

async function seedDatabase() {
  try {
    console.log('\n🌱 Seeding contracts database...\n');

    // Try to fetch real contracts from SAM.gov
    let contracts = await fetchFromSAM();

    // If none returned, use samples
    if (contracts.length === 0) {
      console.log('✓ Using sample contracts for demo\n');
      contracts = sampleContracts;
    } else {
      console.log(`✓ Retrieved ${contracts.length} real contracts from SAM.gov\n`);
    }

    let successCount = 0;
    let failureCount = 0;

    for (const contract of contracts) {
      try {
        // Handle both SAM API format and sample contracts
        let payload;
        
        if (contract.title) {
          // Sample contract format
          payload = contract;
        } else if (contract.opportunityTitle) {
          // SAM v2 format
          payload = {
            id: contract.opportunityID,
            title: contract.opportunityTitle,
            description: contract.solicitationNumber || '',
            agency: contract.agencyName || '',
            deadline: contract.responseDeadLine,
            amount: contract.estimatedAmount || 0,
            status: 'open',
            source: 'SAM.gov',
            sourceUrl: `https://sam.gov/opp/${contract.opportunityID}`
          };
        } else {
          // SAM v1 API format (current)
          payload = {
            id: contract.id || contract.noticeId,
            title: contract.title || contract.solicitationNumber,
            description: contract.description || '',
            agency: contract.department || contract.agency || '',
            deadline: contract.deadline || contract.responseDeadline,
            amount: contract.amount || contract.estimatedAmount || 0,
            status: contract.status || 'open',
            source: 'SAM.gov',
            sourceUrl: contract.url || `https://sam.gov/opp/${contract.id}`
          };
        }

        await axios.post(`${BACKEND_URL}/api/contracts`, payload);
        console.log(`✅ Added: ${payload.title}`);
        successCount++;
      } catch (error) {
        if (error.response?.status !== 400) {
          console.error(`❌ Failed: ${error.message}`);
          failureCount++;
        }
      }
    }

    console.log(`\n📊 Results: ${successCount} added, ${failureCount} failed`);
    console.log(`\n✨ Database seeded! Visit http://localhost:3000\n`);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
}

seedDatabase();
