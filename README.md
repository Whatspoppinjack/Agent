# Government Contracts Delivery Platform

A full-stack application for fetching, processing, and delivering government contracts from federal databases with an autonomous agent system for continuous synchronization.

## Features

- **Web Dashboard**: React-based frontend for browsing and managing government contracts
- **REST API**: Express.js backend for contract data management and retrieval
- **Autonomous Agent**: Scheduled service that continuously fetches contracts from government APIs
- **Database**: MongoDB for efficient contract storage and analytics
- **API Integrations**: Support for SAM.gov, FedBizOpps, and other government contract databases

## Project Structure

```
├── backend/           # Express.js API server
│   ├── src/
│   │   └── index.js   # Main server file
│   └── package.json
├── frontend/          # React dashboard
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles
│   ├── index.html
│   └── package.json
├── agent/             # Autonomous contract fetching service
│   ├── src/
│   │   └── index.js   # Agent service
│   └── package.json
├── .env.example       # Environment variables template
└── docker-compose.yml # MongoDB setup
```

## Prerequisites

- **Node.js** (v16+)
- **npm** (v7+)
- **MongoDB** (local or Docker)
- **API Keys** (SAM.gov, FedBizOpps if available)

## Setup Instructions

### 1. Clone/Setup Environment

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- MongoDB connection string
- API keys for government portals
- Port configurations

### 2. Start MongoDB

**Option A: Using Docker**
```bash
docker-compose up -d
```

**Option B: Local MongoDB**
```bash
mongod
```

### 3. Install Dependencies

```bash
npm run install-all
```

This installs dependencies for:
- Backend
- Frontend
- Agent

### 4. Development Mode

Run all services concurrently:
```bash
npm run dev
```

Or run services individually:

```bash
# Terminal 1: Backend API
npm run dev:backend

# Terminal 2: Frontend Dashboard
npm run dev:frontend

# Terminal 3: Autonomous Agent
npm run dev:agent
```

## Service URLs

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health
- **MongoDB**: mongodb://localhost:27017

## API Endpoints

### Contracts
- `GET /api/contracts` - Fetch all contracts
- `GET /api/contracts/:id` - Get contract details
- `POST /api/contracts` - Create new contract (admin)
- `PUT /api/contracts/:id` - Update contract (admin)
- `DELETE /api/contracts/:id` - Delete contract (admin)

### System
- `GET /api/health` - Server health check
- `GET /api/stats` - Platform statistics

## Government API Integration

The agent service synchronizes contracts from:

1. **SAM.gov** - Federal procurement opportunities
2. **FedBizOpps** - Government business opportunities
3. Additional government contract databases

### How to Add API Keys

1. Obtain API keys from respective government portals
2. Add to `.env` file:
   ```
   SAM_API_KEY=your_key
   FEDBIZOPPS_API_KEY=your_key
   ```
3. Restart the agent service

## Development Guide

### Adding a New API Integration

Edit `agent/src/index.js`:

```javascript
async function fetchFromNewSource() {
  // Implement API call
  // Parse contracts
  // Save to MongoDB
}
```

### Customizing Frontend

Edit React components in `frontend/src/`:
- `App.jsx` - Main dashboard component
- `App.css` - Styling

### Backend Database Schema

MongoDB collections:
- `contracts` - Contract documents
- `agencies` - Government agencies
- `sync_logs` - API sync logs

## Deployment

### Production Build

```bash
npm run build
```

### Environment Variables for Production

Update `.env` with production values:
- Real MongoDB Atlas connection
- Production API keys
- Secure backend URL

### Docker Deployment

(Docker configuration files to be added)

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB is running
mongo --version

# Verify connection string in .env
# Default: mongodb://localhost:27017/contracts
```

### API Port Already in Use
```bash
# Change PORT in .env
PORT=5001
```

### Agent Not Syncing
```bash
# Check agent logs
npm run dev:agent

# Verify API keys in .env
# Verify MongoDB connection
```

## Contributing

1. Create feature branch
2. Make changes
3. Test locally
4. Submit pull request

## License

MIT License - See LICENSE file for details

## Support

For issues or questions, please create an issue in the repository.
