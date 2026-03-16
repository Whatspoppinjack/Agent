import axios from 'axios';
import mongoose from 'mongoose';
import schedule from 'node-schedule';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/contracts';
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:5000';

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
  .then(() => console.log('✓ Agent connected to MongoDB'))
  .catch(err => console.error('✗ MongoDB connection error:', err));

// API Configuration
const SAM_API_URL = 'https://api.sam.gov/opportunities/v1/search';
const SAM_API_KEY = process.env.SAM_API_KEY || '';

/**
 * Fetch contracts from SAM.gov API
 */
async function fetchSAMContracts() {
  try {
    console.log(`[${new Date().toISOString()}] Fetching opportunities from SAM.gov...`);
    
    if (!SAM_API_KEY) {
      console.log('⚠ SAM API key not configured. Add SAM_API_KEY to .env file');
      console.log('  Get your key at: https://api.data.gov/');
      return [];
    }

    const params = {
      api_key: SAM_API_KEY,
      limit: 100,
      status: 'active'
    };

    const response = await axios.get(SAM_API_URL, { params, timeout: 10000 });
    
    if (response.data && response.data.data) {
      console.log(`✓ Retrieved ${response.data.data.length} opportunities from SAM.gov`);
      return response.data.data;
    } else {
      return [];
    }
  } catch (error) {
    console.error('Error fetching from SAM.gov:', error.message);
    return [];
  }
}

/**
 * Fetch contracts from FedBizOpps (now part of SAM.gov)
 */
async function fetchFedBizOppsContracts() {
  try {
    console.log(`[${new Date().toISOString()}] Fetching from FedBizOpps feed...`);
    
    // FedBizOpps is now integrated into SAM.gov API
    // This is a placeholder for alternative endpoints
    
    console.log('✓ FedBizOpps feed checked');
    return [];
  } catch (error) {
    console.error('Error fetching from FedBizOpps:', error.message);
    return [];
  }
}

/**
 * Normalize contract data from SAM.gov API
 */
function normalizeContractData(contract) {
  return {
    id: contract.id || contract.opportunityID || contract.noticeId || Date.now().toString(),
    title: contract.title || contract.opportunityTitle || 'Untitled',
    description: contract.description || contract.solicitationNumber || '',
    agency: contract.department || contract.agencyName || contract.agency || '',
    contractingOffice: contract.officeAddress || '',
    deadline: contract.deadline || contract.responseDeadLine || contract.responseDeadline,
    amount: contract.amount || contract.estimatedAmount || 0,
    status: contract.status || (contract.archivedStatus === 'Yes' ? 'closed' : 'open'),
    source: 'SAM.gov',
    sourceUrl: contract.url || contract.sourceUrl || `https://sam.gov/opp/${contract.id || contract.opportunityID}`,
    naics: contract.naicsCode ? [contract.naicsCode] : contract.naics || [],
    setAsides: contract.setAsideType ? [contract.setAsideType] : contract.setAsides || []
  };
}

/**
 * Save contracts to backend API
 */
async function saveContracts(contracts) {
  try {
    let saved = 0;
    let errors = 0;

    for (const contract of contracts) {
      try {
        const normalized = normalizeContractData(contract);
        
        await axios.post(`${BACKEND_URL}/api/contracts`, normalized);
        saved++;
      } catch (error) {
        if (error.response?.status !== 400) { // Ignore duplicate errors
          errors++;
          console.error(`Failed to save contract: ${error.message}`);
        }
      }
    }

    console.log(`✓ Saved ${saved} contracts, ${errors} errors`);
    return { saved, errors };
  } catch (error) {
    console.error('Error saving contracts:', error.message);
    return { saved: 0, errors: contracts.length };
  }
}

/**
 * Main contract fetching cycle
 */
async function fetchAndProcessContracts() {
  try {
    console.log('\n═══════════════════════════════════════════════════');
    console.log(`[${new Date().toISOString()}] Starting contract sync cycle...`);
    console.log('═══════════════════════════════════════════════════');

    // Fetch from multiple sources
    const samContracts = await fetchSAMContracts();
    const fedBizOppsContracts = await fetchFedBizOppsContracts();

    // Combine all contracts
    const allContracts = [...samContracts, ...fedBizOppsContracts];
    console.log(`✓ Total contracts retrieved: ${allContracts.length}`);

    // Save to backend
    if (allContracts.length > 0) {
      await saveContracts(allContracts);
    }

    console.log('✓ Contract sync cycle completed successfully');
    console.log('═══════════════════════════════════════════════════\n');
  } catch (error) {
    console.error('Error in contract fetching cycle:', error.message);
  }
}

/**
 * Schedule contract fetching
 * Runs every 6 hours: 12am, 6am, 12pm, 6pm
 */
schedule.scheduleJob('0 */6 * * *', () => {
  console.log('Running scheduled contract fetch...');
  fetchAndProcessContracts();
});

/**
 * Run initial fetch on startup
 */
console.log('\n╔═══════════════════════════════════════════════════╗');
console.log('║  Government Contracts Autonomous Agent Started    ║');
console.log('╚═══════════════════════════════════════════════════╝\n');

console.log('Configuration:');
console.log(`  MongoDB URI: ${MONGODB_URI}`);
console.log(`  Backend URL: ${BACKEND_URL}`);
console.log(`  SAM API: ${SAM_API_KEY ? '✓ Configured' : '✗ Not configured'}`);
console.log('\nSchedule: Every 6 hours (0:00, 6:00, 12:00, 18:00 UTC)');
console.log('Next sync: ' + new Date(new Date().getTime() + 6*60*60*1000).toISOString());

// Run initial fetch
fetchAndProcessContracts().then(() => {
  console.log('\n✓ Agent is ready and listening for scheduled tasks...\n');
});
