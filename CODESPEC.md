# CodeSpec: AI Place Search Implementation

**Status:** 🚧 In Progress
**Start Date:** November 17, 2025
**Target MVP:** 10 weeks

---

## Implementation Strategy

We'll build incrementally, testing each component as we go. Each step builds on the previous one, creating a solid foundation for our competitive advantages.

---

## Phase 1: Foundation (Weeks 1-2)

### Step 1.1: Project Structure Setup ✅
**Goal:** Set up monorepo with proper tooling

**Tasks:**
- [x] Create monorepo structure (Turborepo)
- [x] Configure TypeScript for all packages
- [x] Set up ESLint and Prettier
- [x] Configure Git hooks with Husky
- [x] Set up CI/CD with GitHub Actions

**Files Created:**
- `package.json` (root)
- `turbo.json`
- `.eslintrc.js`
- `.prettierrc`
- `.husky/pre-commit`
- `.github/workflows/ci.yml`

### Step 1.2: Backend Foundation 🔄 IN PROGRESS
**Goal:** Set up Hono API with database

**Tasks:**
- [ ] Initialize Hono server
- [ ] Configure PostgreSQL with PostGIS
- [ ] Set up Drizzle ORM
- [ ] Create database schema
- [ ] Set up Redis for caching
- [ ] Configure environment variables
- [ ] Add health check endpoint

**Files to Create:**
- `apps/api/src/index.ts`
- `apps/api/src/db/schema.ts`
- `apps/api/src/db/client.ts`
- `apps/api/src/config/env.ts`
- `apps/api/src/middleware/cors.ts`
- `apps/api/src/middleware/logger.ts`

### Step 1.3: Frontend Foundation
**Goal:** Set up Next.js with UI components

**Tasks:**
- [ ] Initialize Next.js 15 app
- [ ] Configure Tailwind CSS
- [ ] Set up shadcn/ui components
- [ ] Create base layout
- [ ] Add routing structure
- [ ] Configure TanStack Query

**Files to Create:**
- `apps/web/src/app/layout.tsx`
- `apps/web/src/app/page.tsx`
- `apps/web/tailwind.config.ts`
- `apps/web/src/lib/api-client.ts`

---

## Phase 2: Core Search (Weeks 3-4)

### Step 2.1: Query Parser (Competitive Advantage #1) 🎯
**Goal:** Best-in-class NLP query understanding

**Tasks:**
- [ ] Set up OpenAI API integration
- [ ] Build intent classifier
- [ ] Create entity extractor
- [ ] Implement implicit requirement inference
- [ ] Add confidence scoring
- [ ] Write comprehensive tests

**Files to Create:**
- `apps/api/src/services/nlp/query-parser.ts`
- `apps/api/src/services/nlp/intent-classifier.ts`
- `apps/api/src/services/nlp/entity-extractor.ts`
- `apps/api/src/services/nlp/types.ts`
- `apps/api/src/services/nlp/__tests__/query-parser.test.ts`

**Success Criteria:**
- 90%+ accuracy on test queries
- <200ms parse time
- Handles 20+ different query patterns

### Step 2.2: Geospatial Search
**Goal:** Fast, accurate location-based search

**Tasks:**
- [ ] Set up PostGIS queries
- [ ] Implement distance calculation
- [ ] Add radius filtering
- [ ] Create spatial indexes
- [ ] Optimize query performance

**Files to Create:**
- `apps/api/src/services/search/geospatial-search.ts`
- `apps/api/src/db/migrations/002_spatial_indexes.sql`

### Step 2.3: Basic Place API
**Goal:** CRUD operations for places

**Tasks:**
- [ ] Create place endpoints (GET, POST, PATCH)
- [ ] Add pagination
- [ ] Implement filtering
- [ ] Add validation with Zod

**Files to Create:**
- `apps/api/src/routes/places.ts`
- `apps/api/src/services/places/place-service.ts`
- `apps/api/src/validators/place-validator.ts`

---

## Phase 3: Hybrid Search (Weeks 5-6)

### Step 3.1: Vector Search Setup (Competitive Advantage #7)
**Goal:** Semantic understanding of queries

**Tasks:**
- [ ] Set up Qdrant client
- [ ] Create embedding service (OpenAI)
- [ ] Build vector collection
- [ ] Implement semantic search
- [ ] Add geospatial filters to Qdrant

**Files to Create:**
- `apps/api/src/services/search/vector-search.ts`
- `apps/api/src/services/embeddings/embedding-service.ts`
- `apps/api/src/services/qdrant/qdrant-client.ts`

### Step 3.2: Keyword Search
**Goal:** Traditional text-based search

**Tasks:**
- [ ] Set up Meilisearch
- [ ] Index places data
- [ ] Implement search endpoint
- [ ] Add typo tolerance

**Files to Create:**
- `apps/api/src/services/search/keyword-search.ts`
- `apps/api/src/services/meilisearch/meilisearch-client.ts`

### Step 3.3: Search Fusion Engine
**Goal:** Combine all search methods intelligently

**Tasks:**
- [ ] Build result fusion algorithm
- [ ] Implement weighted scoring
- [ ] Add ML ranking model
- [ ] Optimize for <500ms response

**Files to Create:**
- `apps/api/src/services/search/hybrid-search-engine.ts`
- `apps/api/src/services/ranking/ranking-service.ts`
- `apps/api/src/services/ranking/ml-ranker.ts`

---

## Phase 4: Intelligence (Weeks 7-8)

### Step 4.1: Conversational Context (Competitive Advantage #2)
**Goal:** True multi-turn conversations with memory

**Tasks:**
- [ ] Build conversation manager
- [ ] Implement session storage (Redis)
- [ ] Add refinement detection
- [ ] Create filter merging logic
- [ ] Implement behavioral learning

**Files to Create:**
- `apps/api/src/services/conversation/conversation-manager.ts`
- `apps/api/src/services/conversation/session-store.ts`
- `apps/api/src/services/conversation/refinement-parser.ts`

### Step 4.2: Explainable Rankings (Competitive Advantage #3)
**Goal:** Transparent "why this result" explanations

**Tasks:**
- [ ] Build explanation generator
- [ ] Create scoring breakdown
- [ ] Add personalization reasons
- [ ] Implement UI components

**Files to Create:**
- `apps/api/src/services/ranking/explanation-generator.ts`
- `apps/web/src/components/ExplainedResult.tsx`

### Step 4.3: Personalization Engine
**Goal:** Learn user preferences over time

**Tasks:**
- [ ] Build user profile system
- [ ] Implement preference learning
- [ ] Add collaborative filtering
- [ ] Create content-based filtering

**Files to Create:**
- `apps/api/src/services/personalization/profile-builder.ts`
- `apps/api/src/services/personalization/collaborative-filter.ts`
- `apps/api/src/services/personalization/content-filter.ts`

---

## Phase 5: Unique Features (Weeks 9-10)

### Step 5.1: Mood-Based Discovery (Competitive Advantage #4) 🌟
**Goal:** Emotion detection → atmosphere matching

**Tasks:**
- [ ] Build emotion analyzer
- [ ] Create mood-to-place mapping
- [ ] Implement atmosphere search
- [ ] Add UI for mood selection

**Files to Create:**
- `apps/api/src/services/mood/emotion-analyzer.ts`
- `apps/api/src/services/mood/mood-mapper.ts`
- `apps/web/src/components/MoodSelector.tsx`

### Step 5.2: Group Decision Engine (Competitive Advantage #5) 🌟
**Goal:** Collaborative search for groups

**Tasks:**
- [ ] Build group session manager
- [ ] Implement preference aggregation
- [ ] Create consensus algorithm
- [ ] Add voting system

**Files to Create:**
- `apps/api/src/services/group/group-search-session.ts`
- `apps/api/src/services/group/consensus-engine.ts`
- `apps/web/src/components/GroupSearch.tsx`

### Step 5.3: Offline Mode (Competitive Advantage #8) 🌟
**Goal:** Full PWA with offline capability

**Tasks:**
- [ ] Set up service worker
- [ ] Implement IndexedDB storage
- [ ] Add offline search
- [ ] Create sync manager

**Files to Create:**
- `apps/web/src/service-worker.ts`
- `apps/web/src/lib/offline/offline-manager.ts`
- `apps/web/src/lib/offline/sync-manager.ts`

---

## Current Focus: Step 1.2 - Backend Foundation

### Immediate Next Steps

1. **Set up monorepo structure**
2. **Initialize Hono API server**
3. **Configure PostgreSQL + PostGIS**
4. **Create database schema**
5. **Add health check endpoint**

Let's begin! 🚀

---

## Development Principles

### Code Quality
- ✅ TypeScript strict mode everywhere
- ✅ 80%+ test coverage
- ✅ ESLint + Prettier on every commit
- ✅ Meaningful commit messages
- ✅ Documentation for all public APIs

### Performance
- ✅ <500ms API response time
- ✅ <100ms database queries
- ✅ Aggressive caching strategy
- ✅ Optimize bundle size

### Security
- ✅ Input validation (Zod)
- ✅ Rate limiting
- ✅ SQL injection prevention
- ✅ XSS protection
- ✅ CORS configuration

### Testing Strategy
- ✅ Unit tests for all services
- ✅ Integration tests for APIs
- ✅ E2E tests for critical flows
- ✅ Performance benchmarks

---

## Progress Tracking

**Overall Progress:** 5%

| Phase | Status | Progress |
|-------|--------|----------|
| Phase 1: Foundation | 🔄 In Progress | 10% |
| Phase 2: Core Search | ⏳ Pending | 0% |
| Phase 3: Hybrid Search | ⏳ Pending | 0% |
| Phase 4: Intelligence | ⏳ Pending | 0% |
| Phase 5: Unique Features | ⏳ Pending | 0% |

**Next Milestone:** Complete Phase 1.2 (Backend Foundation)

---

**Last Updated:** November 17, 2025
