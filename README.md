# AI Place Search

> Next-generation place discovery powered by AI. Search naturally, discover perfectly.

[![Status](https://img.shields.io/badge/status-planning-yellow)]()
[![License](https://img.shields.io/badge/license-MIT-blue)]()

## Overview

AI Place Search is an intelligent location discovery platform that understands natural language queries and provides personalized, context-aware recommendations. Unlike traditional map applications that rely on keyword matching, we use advanced AI to truly understand what you're looking for.

### The Problem

- **Google Maps:** Great for navigation, poor for discovery. Keyword-based search doesn't understand nuanced requests.
- **Current AI assistants:** Can search the web but lack deep location intelligence and real-time data.
- **Review sites:** Overwhelming options, biased by ads, hard to find exactly what you want.

### Our Solution

Ask naturally:
- "Cozy coffee shop where I can take work calls without disturbing others"
- "Date night restaurant, not too loud, vegetarian options, under $50 per person"
- "Kid-friendly brunch spot with outdoor seating and short wait times"

Get intelligent results that understand context, preferences, and nuance.

## Key Features

### MVP (Phase 1)
- 🤖 **Natural Language Search** - Ask in plain English
- 🗺️ **Interactive Map** - Explore results visually
- 🎯 **Smart Filters** - Distance, price, ratings, amenities
- ⭐ **Favorites** - Save places you want to try
- 📜 **Search History** - Quick access to recent searches

### Coming Soon (Phase 2+)
- 👤 **Personalization** - Learns your preferences
- 🧠 **Conversational Refinement** - "Show cheaper options"
- 📱 **Voice Search** - Hands-free discovery
- 👥 **Social Features** - Share with friends
- 📊 **Review Intelligence** - AI-powered review summaries
- 🗓️ **Multi-Stop Planning** - Plan your entire day

## Tech Stack

### Frontend
- **Framework:** Next.js 15 (App Router, React 19)
- **Styling:** Tailwind CSS + shadcn/ui
- **Maps:** Mapbox GL JS
- **State:** TanStack Query + Zustand
- **Language:** TypeScript 5.3+

### Backend
- **Runtime:** Node.js 20+ with Hono
- **Database:** PostgreSQL 16 + PostGIS
- **Vector DB:** Qdrant
- **Cache:** Redis 7
- **Search:** Meilisearch
- **Language:** TypeScript

### AI/ML
- **LLM:** OpenAI GPT-4o / Anthropic Claude
- **Embeddings:** OpenAI text-embedding-3
- **Vector Search:** Qdrant with geospatial filters

### Infrastructure
- **Hosting:** Vercel (frontend) + Railway (backend)
- **CI/CD:** GitHub Actions
- **Monitoring:** Sentry + Axiom
- **Analytics:** PostHog

## Project Structure

```
ai-place-search/
├── apps/
│   ├── web/                 # Next.js frontend
│   └── api/                 # Hono backend API
├── packages/
│   ├── ui/                  # Shared UI components
│   ├── db/                  # Database schemas & migrations
│   ├── types/               # Shared TypeScript types
│   └── config/              # Shared configs
├── docs/                    # Documentation
├── scripts/                 # Utility scripts
└── .github/                 # CI/CD workflows
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 16+
- Redis 7+
- API Keys:
  - Mapbox
  - OpenAI or Anthropic
  - Clerk (auth)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ai-place-search.git
cd ai-place-search

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Set up database
npm run db:setup

# Run development servers
npm run dev
```

### Environment Variables

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/ai_place_search"
REDIS_URL="redis://localhost:6379"

# APIs
MAPBOX_API_KEY="your_mapbox_key"
OPENAI_API_KEY="your_openai_key"
QDRANT_URL="your_qdrant_url"
QDRANT_API_KEY="your_qdrant_key"

# Auth
CLERK_SECRET_KEY="your_clerk_secret"
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY="your_clerk_public_key"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
API_URL="http://localhost:3001"
```

## Development

```bash
# Run all apps in dev mode
npm run dev

# Run specific app
npm run dev:web    # Frontend only
npm run dev:api    # Backend only

# Type checking
npm run type-check

# Linting
npm run lint

# Testing
npm run test
npm run test:e2e

# Database migrations
npm run db:migrate
npm run db:seed
```

## Roadmap

- [x] Repository setup and planning
- [ ] **Week 1-2:** Project foundation & infrastructure
- [ ] **Week 3-4:** Core search functionality
- [ ] **Week 5-6:** AI integration
- [ ] **Week 7-8:** Features & polish
- [ ] **Week 9-10:** Testing & beta launch
- [ ] **Week 11-16:** Personalization features
- [ ] **Week 17-24:** Advanced AI capabilities

See [ANALYSIS.md](./ANALYSIS.md) for detailed roadmap and feature specifications.

## Documentation

- [Comprehensive Analysis](./ANALYSIS.md) - Full market analysis, technical specs, and roadmap
- [Competitive Analysis](./COMPETITIVE_ANALYSIS.md) - Deep dive into 10+ competitors and how we beat them
- [Implementation Guide](./IMPLEMENTATION_GUIDE.md) - Step-by-step code examples for superior features
- [Quick Start Guide](./QUICK_START.md) - Get started coding in under an hour
- [Recommendations](./RECOMMENDATIONS.md) - Key decisions and best practices
- [Architecture](./docs/ARCHITECTURE.md) - System design and data flow
- [API Documentation](./docs/API.md) - API endpoints and usage
- [Contributing](./CONTRIBUTING.md) - How to contribute

## Contributing

Contributions are welcome! Please read our [Contributing Guide](./CONTRIBUTING.md) before submitting a PR.

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## Contact

- **Website:** [Coming soon]
- **Email:** [Coming soon]
- **Twitter:** [Coming soon]

## Acknowledgments

- Mapbox for mapping infrastructure
- OpenAI for AI capabilities
- All contributors and beta testers

---

**Status:** 🏗️ Currently in planning phase. Star and watch this repo for updates!
