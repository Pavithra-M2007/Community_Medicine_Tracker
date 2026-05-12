# MedTrack — Community Medicine Availability & Smart Tracking System

A production-ready PERN stack healthcare platform that helps users find nearby pharmacies and check medicine availability using an intelligent hybrid estimation system.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### 1. Clone & Install

```bash
# Install all dependencies
npm run install:all
```

### 2. Database Setup

```bash
# Create database
createdb medtrack

# Run schema
psql -d medtrack -f server/src/db/schema.sql

# Seed sample data
psql -d medtrack -f server/src/db/seed.sql
```

### 3. Environment Variables

```bash
# Backend
cp server/.env.example server/.env
# Edit server/.env with your PostgreSQL credentials and JWT secret

# Frontend
# Edit client/.env with your API URL
```

### 4. Run Development Servers

```bash
# Terminal 1 - Backend
npm run dev:server

# Terminal 2 - Frontend
npm run dev:client
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

---

## 🏗️ Architecture

```
medtrack/
├── server/                    # Express.js Backend
│   ├── src/
│   │   ├── controllers/       # Route handlers
│   │   ├── routes/            # API routes
│   │   ├── middleware/        # Auth, error handling
│   │   ├── services/          # Smart availability engine
│   │   ├── db/                # PostgreSQL connection + schema
│   │   └── utils/
│   ├── index.js               # Server entry point
│   └── .env
│
└── client/                    # React.js Frontend
    └── src/
        ├── api/               # Axios API layer
        ├── context/           # Auth context
        ├── components/
        │   ├── ui/            # Reusable UI components
        │   └── layout/        # Navbar, Footer, Layout
        └── pages/
            ├── user/          # User dashboard
            ├── pharmacy/      # Pharmacy owner pages
            └── admin/         # Admin dashboard
```

---

## 🧠 Smart Availability Engine

The core intelligence of MedTrack:

```
Estimated Stock = Initial Stock - (Days Since Update × Avg Daily Sales)
```

**Status Classification:**
| Status | Condition |
|--------|-----------|
| ✅ Available | Estimated stock > 20% of initial |
| ⚠️ Low Stock | Estimated stock ≤ 20% of initial |
| 🟠 Likely Out | Estimated stock ≤ 0 |
| ⏰ Data Outdated | Last update > 30 days ago |
| ❌ Out of Stock | Manually marked by owner |

**Confidence Score** adjusts based on:
- Data freshness (decreases with age)
- User feedback (positive/negative validation)

---

## 👥 User Roles

| Role | Access |
|------|--------|
| **User** | Search medicines, view pharmacies, submit feedback |
| **Pharmacy Owner** | Manage inventory, view analytics, bulk upload |
| **Admin** | Approve pharmacies, manage users, add medicines |

**Demo Admin:** admin@medtrack.com / Admin@123

---

## 🗄️ Database Schema

8 tables with proper relationships:
- `users` — Authentication & roles
- `pharmacies` — Pharmacy profiles with geo-coordinates
- `medicines` — Medicine catalog
- `inventory` — Stock tracking with smart estimation fields
- `feedback` — User availability confirmations
- `ratings` — Pharmacy ratings
- `notifications` — System notifications
- `activity_logs` — Audit trail

---

## 🌐 API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### Medicines
- `GET /api/medicines?q=paracetamol` — Search medicines
- `GET /api/medicines/:id` — Medicine details with pharmacy availability
- `GET /api/medicines/categories` — All categories

### Pharmacies
- `GET /api/pharmacies/nearby?lat=&lng=&radius=` — Nearby pharmacies
- `GET /api/pharmacies/:id` — Pharmacy details with inventory
- `POST /api/pharmacies` — Register pharmacy (owner)

### Inventory (Owner only)
- `GET /api/inventory` — Get inventory
- `POST /api/inventory` — Add/update medicine
- `PATCH /api/inventory/:medicineId/out-of-stock` — Mark out of stock
- `POST /api/inventory/bulk-upload` — CSV bulk upload

### Admin
- `GET /api/admin/stats` — Platform statistics
- `PATCH /api/admin/pharmacies/:id/approve` — Approve pharmacy
- `POST /api/admin/medicines` — Add medicine to catalog

---

## 🚀 Deployment

### Frontend → Vercel
```bash
cd client
npm run build
# Deploy to Vercel — auto-detects React app
# Set REACT_APP_API_URL env var in Vercel dashboard
```

### Backend → Render
```bash
# Connect GitHub repo to Render
# Build command: cd server && npm install
# Start command: cd server && npm start
# Set all env vars from .env.production
```

### Database → NeonDB / Supabase
```bash
# Create PostgreSQL database on NeonDB (free tier)
# Copy connection string to DATABASE_URL env var
# Run schema.sql in the SQL editor
```

---

## 🔒 Security Features

- JWT authentication with expiry
- bcrypt password hashing (12 rounds)
- Role-based access control
- Rate limiting (200 req/15min)
- Helmet.js security headers
- CORS configuration
- Input validation
- SQL injection prevention (parameterized queries)

---

## 📦 CSV Bulk Upload Format

```csv
medicine_name,stock,avg_daily_sales,price
Paracetamol 500mg,100,5,15.00
Amoxicillin 250mg,50,3,45.00
```

---

## 🗺️ Map Integration

Uses **OpenStreetMap + Leaflet** (free, no API key needed).

For Google Maps, set `REACT_APP_GOOGLE_MAPS_KEY` and update `NearbyPage.js` to use `@react-google-maps/api`.
