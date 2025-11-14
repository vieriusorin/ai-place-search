# Quick Start Guide

This guide will help you get started building AI Place Search in the next hour.

## 🎯 Goal

By the end of this guide, you'll have:
- Project structure set up
- Development environment configured
- First API call working
- Basic UI rendering

## ⚡ Prerequisites

Before starting, ensure you have:

```bash
✅ Node.js 20+ installed
✅ PostgreSQL 16+ installed and running
✅ Redis installed and running
✅ Git installed
✅ Code editor (VS Code recommended)
```

Check versions:
```bash
node --version    # Should be v20.x.x or higher
npm --version     # Should be 10.x.x or higher
psql --version    # Should be 16.x or higher
redis-cli --version
```

## 🚀 Step-by-Step Setup

### Step 1: Get API Keys (15 minutes)

You'll need accounts and API keys from these services:

#### 1.1 Mapbox (Maps & Geocoding)
1. Go to https://www.mapbox.com/
2. Sign up for free account
3. Navigate to **Account → Access tokens**
4. Copy your **default public token**
5. Create a new **secret token** with all scopes
6. Save both tokens

#### 1.2 OpenAI (AI/LLM)
1. Go to https://platform.openai.com/
2. Sign up / log in
3. Navigate to **API keys**
4. Click **Create new secret key**
5. Name it "ai-place-search-dev"
6. Save the key (you won't see it again)

#### 1.3 Qdrant Cloud (Vector Database)
1. Go to https://cloud.qdrant.io/
2. Sign up for free account
3. Create a new cluster (free tier)
4. Get your **API URL** and **API Key**
5. Save both

#### 1.4 Clerk (Authentication)
1. Go to https://clerk.com/
2. Sign up for free account
3. Create new application: "AI Place Search"
4. Copy **Publishable key** and **Secret key**
5. Save both

### Step 2: Initialize Project (10 minutes)

```bash
# Create project structure
cd ai-place-search

# Initialize monorepo
npx create-turbo@latest . --example basic

# Or manually create structure
mkdir -p apps/{web,api} packages/{ui,db,types,config} docs scripts

# Initialize package.json for root
npm init -y

# Add workspaces to package.json
# Edit package.json and add:
{
  "name": "ai-place-search",
  "private": true,
  "workspaces": [
    "apps/*",
    "packages/*"
  ],
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "test": "turbo run test",
    "lint": "turbo run lint"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.3.3",
    "prettier": "^3.1.1",
    "eslint": "^8.56.0"
  }
}

# Install root dependencies
npm install
```

### Step 3: Set Up Frontend (Next.js) (10 minutes)

```bash
# Create Next.js app
cd apps
npx create-next-app@latest web \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*"

cd web

# Install additional dependencies
npm install \
  @tanstack/react-query \
  @clerk/nextjs \
  mapbox-gl \
  @mapbox/mapbox-gl-geocoder \
  zustand \
  zod \
  react-hook-form \
  @hookform/resolvers

# Install UI library
npx shadcn-ui@latest init
```

**Configure apps/web/.env.local:**
```env
NEXT_PUBLIC_MAPBOX_TOKEN=your_mapbox_public_token
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_public_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### Step 4: Set Up Backend (Hono API) (15 minutes)

```bash
# Create API directory
cd ../../apps
mkdir api && cd api

# Initialize package.json
npm init -y

# Install dependencies
npm install \
  hono \
  @hono/node-server \
  postgres \
  @neondatabase/serverless \
  ioredis \
  @qdrant/js-client-rest \
  openai \
  dotenv \
  zod

# Install dev dependencies
npm install -D \
  typescript \
  @types/node \
  tsx \
  nodemon

# Create tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
EOF

# Create basic server structure
mkdir -p src/{routes,services,lib,types}

# Create main server file
cat > src/index.ts << 'EOF'
import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'

const app = new Hono()

// Middleware
app.use('*', logger())
app.use('*', cors({
  origin: ['http://localhost:3000'],
  credentials: true,
}))

// Health check
app.get('/health', (c) => c.json({ status: 'ok' }))

// Routes
app.get('/api/search', async (c) => {
  const query = c.req.query('q')
  // TODO: Implement search logic
  return c.json({
    query,
    results: [],
    message: 'Search endpoint working!'
  })
})

const port = 3001
console.log(`🚀 Server running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port
})
EOF

# Add scripts to package.json
cat > package.json << 'EOF'
{
  "name": "api",
  "type": "module",
  "scripts": {
    "dev": "nodemon --watch src --exec tsx src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
EOF
```

**Configure apps/api/.env:**
```env
DATABASE_URL=postgresql://localhost:5432/ai_place_search
REDIS_URL=redis://localhost:6379
MAPBOX_SECRET_TOKEN=your_mapbox_secret_token
OPENAI_API_KEY=your_openai_key
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_key
PORT=3001
NODE_ENV=development
```

### Step 5: Set Up Database (10 minutes)

```bash
# Create database
createdb ai_place_search

# Or via psql
psql postgres
CREATE DATABASE ai_place_search;
\q

# Enable PostGIS extension
psql ai_place_search
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS vector;
\q

# Create initial migration
mkdir -p apps/api/src/db/migrations

cat > apps/api/src/db/migrations/001_initial.sql << 'EOF'
-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  avatar_url TEXT,
  preferences JSONB DEFAULT '{}',
  tier VARCHAR(50) DEFAULT 'free',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Places table
CREATE TABLE places (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  external_id VARCHAR(255) UNIQUE,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  address TEXT,
  location GEOGRAPHY(POINT, 4326) NOT NULL,
  rating DECIMAL(2,1),
  price_level INTEGER,
  phone VARCHAR(50),
  website TEXT,
  hours JSONB,
  amenities TEXT[],
  photos TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial index for location queries
CREATE INDEX idx_places_location ON places USING GIST(location);

-- Searches table
CREATE TABLE searches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  query TEXT NOT NULL,
  parsed_intent JSONB,
  filters JSONB,
  location GEOGRAPHY(POINT, 4326),
  results_count INTEGER,
  clicked_place_id UUID REFERENCES places(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Favorites table
CREATE TABLE favorites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  place_id UUID REFERENCES places(id) ON DELETE CASCADE,
  notes TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, place_id)
);

-- Index for user queries
CREATE INDEX idx_searches_user_id ON searches(user_id);
CREATE INDEX idx_favorites_user_id ON favorites(user_id);
EOF

# Run migration
psql ai_place_search < apps/api/src/db/migrations/001_initial.sql
```

### Step 6: Test the Setup (5 minutes)

#### 6.1 Test Backend

```bash
# Terminal 1: Start API server
cd apps/api
npm run dev

# Terminal 2: Test health endpoint
curl http://localhost:3001/health
# Should return: {"status":"ok"}

# Test search endpoint
curl "http://localhost:3001/api/search?q=coffee"
# Should return JSON with message
```

#### 6.2 Test Frontend

```bash
# Terminal 3: Start Next.js
cd apps/web
npm run dev

# Open browser: http://localhost:3000
# You should see Next.js welcome page
```

#### 6.3 Test Database

```bash
psql ai_place_search

-- Check tables
\dt

-- Test PostGIS
SELECT PostGIS_version();

-- Exit
\q
```

## 🎨 Quick UI Test

Replace `apps/web/src/app/page.tsx`:

```tsx
'use client'

import { useState } from 'react'

export default function Home() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const handleSearch = async () => {
    setLoading(true)
    try {
      const response = await fetch(
        `http://localhost:3001/api/search?q=${encodeURIComponent(query)}`
      )
      const data = await response.json()
      setResults(data)
    } catch (error) {
      console.error('Search failed:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-center text-gray-900">
          🤖 AI Place Search
        </h1>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search for places naturally..."
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />

          <button
            onClick={handleSearch}
            disabled={loading || !query}
            className="mt-4 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>

        {results && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Results:</h2>
            <pre className="bg-gray-50 p-4 rounded overflow-auto text-sm">
              {JSON.stringify(results, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}
```

Refresh http://localhost:3000 and try searching!

## ✅ Verification Checklist

- [ ] Node.js 20+ installed
- [ ] PostgreSQL running with PostGIS
- [ ] Redis running
- [ ] All API keys acquired
- [ ] Frontend running on http://localhost:3000
- [ ] Backend running on http://localhost:3001
- [ ] Database tables created
- [ ] Health endpoint returns OK
- [ ] Search UI renders
- [ ] Search request reaches backend

## 🐛 Common Issues

### Port Already in Use
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 3001
lsof -ti:3001 | xargs kill -9
```

### PostgreSQL Connection Error
```bash
# Check if PostgreSQL is running
pg_isready

# Start PostgreSQL (Mac)
brew services start postgresql@16

# Start PostgreSQL (Linux)
sudo systemctl start postgresql
```

### Redis Connection Error
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Start Redis (Mac)
brew services start redis

# Start Redis (Linux)
sudo systemctl start redis
```

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 🎯 Next Steps

Now that your environment is set up:

1. **Implement AI query parsing** (apps/api/src/services/ai.ts)
2. **Add Mapbox integration** (apps/web/src/components/Map.tsx)
3. **Create search service** (apps/api/src/services/search.ts)
4. **Build place details page** (apps/web/src/app/places/[id]/page.tsx)
5. **Add authentication flows** (Clerk setup)

See [ANALYSIS.md](./ANALYSIS.md) for detailed feature implementation guide.

## 📚 Additional Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Hono Docs](https://hono.dev/)
- [Mapbox GL JS Docs](https://docs.mapbox.com/mapbox-gl-js/)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [Qdrant Docs](https://qdrant.tech/documentation/)
- [PostGIS Docs](https://postgis.net/documentation/)

## 💬 Need Help?

- Check [ANALYSIS.md](./ANALYSIS.md) for architecture details
- Review [API.md](./docs/API.md) for API specs
- Open an issue on GitHub
- Join our Discord [coming soon]

---

**Happy coding! 🚀**
