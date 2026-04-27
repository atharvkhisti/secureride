# SecureRide 🛡️🚗

A minimal Uber-clone web application built specifically to demonstrate **strong cybersecurity principles**, defense-in-depth architecture, and the mitigation of STRIDE threats.

## Features

- **Cybersecurity Focus**: Implements 13 critical security layers including RBAC, IDOR prevention, DoS/ATO protection, NoSQL injection prevention, XSS sanitization, and comprehensive audit logging.
- **Rider Flow**: Book rides, view ride history, and see routes on a live map.
- **Driver Flow**: View available rides, accept rides, and complete them with navigation.
- **Zero Paid APIs**: Uses 100% free open-source mapping (Leaflet, OpenStreetMap) and routing (OSRM).

## Prerequisites

- Node.js (v18+)
- MongoDB (Running locally on `mongodb://localhost:27017` or Atlas connection string)

## Quick Start Guide

### 1. Database Setup
Ensure MongoDB is running locally. If using MongoDB Atlas, you'll need to update the `.env` file in the next step.

### 2. Backend Setup
```bash
cd server
npm install
# The .env file has already been created from .env.example
npm run dev
```
The backend will start on `http://localhost:5000`.

### 3. Frontend Setup
Open a new terminal window:
```bash
cd client
npm install
npm run dev
```
The frontend will start on `http://localhost:5173`.

### 4. Usage
1. Open `http://localhost:5173` in your browser.
2. Register a new user with the role **Rider**.
3. Open an Incognito window and register a new user with the role **Driver**.
4. Book a ride as the Rider.
5. See the ride appear for the Driver, accept it, and mark it as complete.
6. Explore the `error.log` and `combined.log` in the `server` folder, or query the `auditlogs` collection in MongoDB to see the security tracking in action.

## Documentation

Check the `docs/` folder for detailed cybersecurity explanations:
- `SECURITY.md`: Detailed breakdown of all security layers implemented.
- `ATTACK_EXAMPLES.md`: Examples of common attacks and how this app prevents them.
- `API_ROUTES.md`: Full API endpoint reference.
