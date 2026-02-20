# Telemetry Analytics Dashboard

A production-grade MERN stack application designed to analyze and visualize over 30,000+ telemetry documents efficiently.

## 🚀 Architecture and Approach

### 1. Data Processing Strategy
To efficiently handle ~32k documents without loading the client:
- **Backend Aggregation**: The Node.js/Express `analyticsController` leverages native MongoDB `$group`, `$project`, `$bucket`, and `$sort` pipelines. Only summarized data points are transmitted to the frontend.
- **Indexing**: The Mongoose Schema defines B-Tree indexes on the most frequently queried keys (`device.brand`, `appState`, `coords.speed`, etc.) to guarantee high-performance queries.

### 2. Frontend Real-Time Dashboard
- Built with **React** and **Vite** for incredibly fast HMR and build times.
- Styled using **Tailwind CSS v4** for modular, responsive utility classes.
- Used **Recharts** for memoized, reactive SVG charting and **React-Leaflet** for clustering global tracking coordinates.
- Component-based architecture isolating Bar, Line, Pie, Map, and AI logic to prevent unnecessary re-renders. 

### 3. NLP AI Assistant (Ask Data Copilot)
An `askController` intercepts natural language questions (e.g., *"Which device brand has most records?"*). It uses a lightweight regex/keyword routing layer to execute predefined aggregation pipelines, returning localized insights without involving any external paid AI/LLM models.

## ⚙️ Environment Variables

### Backend (`/backend/.env`)
```
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/telemetry?retryWrites=true&w=majority
NODE_ENV=development
```

### Frontend (`/frontend/.env`)
```
VITE_API_URL=https://your-render-backend.onrender.com/api
```

## 💻 Setup Instructions

1. **Clone the repository:**
   ```bash
   git clone <repo_url> && cd <repo>
   ```

2. **Run Backend & Seed Database:**
   ```bash
   cd backend
   npm install
   # Create a .env file with MONGODB_URI and run the seed script once:
   npm run seed
   
   # Start the development server
   npm run dev
   ```

3. **Run Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 🚢 Deployment Steps

This repository includes a `.github/workflows/deploy.yml` pipeline.
1. **Frontend (Vercel)**: When code is pushed to `main`, the Workflow triggers a `vercel-action`. You need to set `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` as GitHub Secrets.
2. **Backend (Render)**: Connect your repo to Render.com and copy the "Deploy Hook". Add this URL as `RENDER_DEPLOY_HOOK` in GitHub Secrets. The Github Action will `curl` this hook to trigger auto-deployments safely.
3. **Database (MongoDB Atlas)**: Set up Network Access to `0.0.0.0/0` or bind to Render's IP pool. Add the connection URI to Render environment variables.
4. **Data Seeding**: By default, the CI/CD pipeline skips data seeding unless you explicitly set the GitHub Secret/Variable `RUN_SEED` to `true`. This prevents accidentally seeding or clearing your database on every minor code push.

## 📈 Scaling Suggestions

If the dataset scales from 32k to 300 million+:
1. **Materialized Views**: Use MongoDB Scheduled Triggers to run aggregations every hour and store them in a pre-computed `Analytics_Daily` collection. Read from this new collection.
2. **Time Series Collections**: Convert the `Telemetry` collection schemas to leverage native MongoDB Time Series features for incredible compression on timestamped data.
3. **Redis Caching**: Wrap `/api/dashboard/*` routes in a Radis caching layer with a 5-minute TTL.
4. **Data Pagination on Maps**: Render tens of thousands of coordinates on Leaflet via GeoJSON clustering plugins (`MarkerCluster`) or vector tile servers (Mapbox/PostGIS) instead of transferring pure JSON arrays.
