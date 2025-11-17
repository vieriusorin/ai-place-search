# Implementation Guide: Building Superior Features

**Based on Competitive Analysis**
**Last Updated:** November 17, 2025

---

## Overview

This guide provides step-by-step implementation details for building features that surpass our competitors. Each section includes architecture, code examples, and best practices learned from competitive analysis.

---

## Table of Contents

1. [Enhanced Query Parser](#1-enhanced-query-parser)
2. [Conversational Search Engine](#2-conversational-search-engine)
3. [Hybrid Search Architecture](#3-hybrid-search-architecture)
4. [Explainable Ranking System](#4-explainable-ranking-system)
5. [Mood-Based Discovery](#5-mood-based-discovery)
6. [Group Decision Engine](#6-group-decision-engine)
7. [Predictive Suggestions](#7-predictive-suggestions)
8. [Offline-First Architecture](#8-offline-first-architecture)
9. [Privacy-Preserving Search](#9-privacy-preserving-search)
10. [Real-Time Personalization](#10-real-time-personalization)

---

## 1. Enhanced Query Parser

### Problem with Competitors
- ChatGPT: General-purpose, not optimized for place queries
- Yelp: Keyword-based, misses nuance
- Google: Good but doesn't explain understanding

### Our Superior Approach

#### Architecture

```
User Query
    ↓
Intent Classifier (Fine-tuned BERT)
    ↓
Entity Extractor (SpaCy + Custom NER)
    ↓
Context Enricher (Add implicit requirements)
    ↓
Filter Generator (Map to database queries)
    ↓
Structured Query Object
```

#### Implementation

**Step 1: Set up the NLP pipeline**

```typescript
// apps/api/src/services/nlp/query-parser.ts

import { OpenAI } from 'openai';
import * as spacy from 'spacy';

interface ParsedQuery {
  originalQuery: string;
  intent: QueryIntent;
  entities: ExtractedEntities;
  filters: SearchFilters;
  implicitRequirements: string[];
  confidence: number;
}

interface QueryIntent {
  primary: 'find_place' | 'get_recommendation' | 'compare_places' | 'plan_visit';
  secondary?: 'work_friendly' | 'date_night' | 'family_outing' | 'quick_bite';
  urgency: 'now' | 'soon' | 'planning' | 'someday';
  mood?: 'stressed' | 'excited' | 'relaxed' | 'adventurous';
}

interface ExtractedEntities {
  placeTypes: string[];
  location?: {
    type: 'specific' | 'relative' | 'neighborhood';
    value: string;
    coordinates?: [number, number];
  };
  cuisine?: string[];
  amenities: string[];
  attributes: string[];
  priceRange?: [number, number];
  timeContext?: 'breakfast' | 'lunch' | 'dinner' | 'late_night';
}

class QueryParser {
  private openai: OpenAI;
  private nlp: spacy.Language;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.nlp = spacy.load('en_core_web_sm');
  }

  async parse(query: string, userContext?: UserContext): Promise<ParsedQuery> {
    // Step 1: Classify intent using GPT-4
    const intent = await this.classifyIntent(query, userContext);

    // Step 2: Extract entities using hybrid approach
    const entities = await this.extractEntities(query);

    // Step 3: Enrich with implicit requirements
    const implicitRequirements = this.inferImplicitRequirements(
      query,
      intent,
      entities
    );

    // Step 4: Generate structured filters
    const filters = this.generateFilters(entities, implicitRequirements, userContext);

    // Step 5: Calculate confidence score
    const confidence = this.calculateConfidence(intent, entities);

    return {
      originalQuery: query,
      intent,
      entities,
      filters,
      implicitRequirements,
      confidence,
    };
  }

  private async classifyIntent(
    query: string,
    userContext?: UserContext
  ): Promise<QueryIntent> {
    const prompt = `Analyze this place search query and classify the user's intent.

Query: "${query}"
${userContext ? `Time: ${userContext.timeOfDay}, Day: ${userContext.dayOfWeek}` : ''}

Classify:
1. Primary intent (find_place, get_recommendation, compare_places, plan_visit)
2. Secondary intent if any (work_friendly, date_night, family_outing, quick_bite)
3. Urgency (now, soon, planning, someday)
4. Mood if detectable (stressed, excited, relaxed, adventurous)

Return JSON only.`;

    const response = await this.openai.chat.completions.create({
      model: 'gpt-4o-mini', // Cheaper for classification
      messages: [
        { role: 'system', content: 'You are a place search intent classifier. Return only valid JSON.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    return JSON.parse(response.choices[0].message.content);
  }

  private async extractEntities(query: string): Promise<ExtractedEntities> {
    // Use SpaCy for basic NER
    const doc = this.nlp(query);

    const entities: ExtractedEntities = {
      placeTypes: [],
      amenities: [],
      attributes: [],
    };

    // Extract place types (use custom trained model)
    const placeTypePatterns = [
      /\b(restaurant|cafe|coffee shop|bar|pub|park|gym|spa|hotel|museum)\b/gi,
    ];

    placeTypePatterns.forEach((pattern) => {
      const matches = query.match(pattern);
      if (matches) {
        entities.placeTypes.push(...matches.map((m) => m.toLowerCase()));
      }
    });

    // Extract amenities
    const amenityPatterns = {
      wifi: /\b(wifi|wi-fi|internet|online)\b/i,
      parking: /\b(parking|park|garage)\b/i,
      outdoor: /\b(outdoor|patio|terrace|garden)\b/i,
      wheelchair: /\b(wheelchair|accessible|handicap)\b/i,
      pets: /\b(pet|dog|cat) friendly\b/i,
    };

    Object.entries(amenityPatterns).forEach(([amenity, pattern]) => {
      if (pattern.test(query)) {
        entities.amenities.push(amenity);
      }
    });

    // Extract attributes
    const attributePatterns = {
      quiet: /\b(quiet|calm|peaceful|silent)\b/i,
      loud: /\b(loud|lively|energetic|vibrant)\b/i,
      cozy: /\b(cozy|intimate|small|warm)\b/i,
      spacious: /\b(spacious|big|large|roomy)\b/i,
      trendy: /\b(trendy|hip|modern|stylish)\b/i,
      casual: /\b(casual|relaxed|laid-back)\b/i,
      upscale: /\b(upscale|fancy|fine dining|elegant)\b/i,
    };

    Object.entries(attributePatterns).forEach(([attribute, pattern]) => {
      if (pattern.test(query)) {
        entities.attributes.push(attribute);
      }
    });

    // Extract price indicators
    const priceMatch = query.match(/\$+/g);
    if (priceMatch) {
      const priceLevel = priceMatch[0].length;
      entities.priceRange = [priceLevel, priceLevel];
    }

    // Extract time context
    const timePatterns = {
      breakfast: /\b(breakfast|morning|brunch)\b/i,
      lunch: /\b(lunch|midday)\b/i,
      dinner: /\b(dinner|evening)\b/i,
      late_night: /\b(late night|after hours|open late)\b/i,
    };

    for (const [time, pattern] of Object.entries(timePatterns)) {
      if (pattern.test(query)) {
        entities.timeContext = time as any;
        break;
      }
    }

    return entities;
  }

  private inferImplicitRequirements(
    query: string,
    intent: QueryIntent,
    entities: ExtractedEntities
  ): string[] {
    const implicit: string[] = [];

    // Work-friendly queries
    if (
      /\b(work|working|laptop|study|studying)\b/i.test(query) ||
      intent.secondary === 'work_friendly'
    ) {
      implicit.push('wifi', 'power_outlets', 'comfortable_seating', 'moderate_noise', 'long_stays_welcome');
    }

    // Date night queries
    if (
      /\b(date|romantic|anniversary)\b/i.test(query) ||
      intent.secondary === 'date_night'
    ) {
      implicit.push('romantic_ambiance', 'dim_lighting', 'table_service', 'moderate_to_quiet');
    }

    // Family queries
    if (/\b(family|kids|children)\b/i.test(query) || intent.secondary === 'family_outing') {
      implicit.push('kid_friendly', 'high_chairs', 'kids_menu', 'spacious');
    }

    // Quick bite queries
    if (/\b(quick|fast|grab|takeout)\b/i.test(query) || intent.secondary === 'quick_bite') {
      implicit.push('quick_service', 'takeout_available', 'short_wait');
    }

    // Stress relief
    if (intent.mood === 'stressed') {
      implicit.push('calm_atmosphere', 'quiet', 'peaceful', 'relaxing');
    }

    return implicit;
  }

  private generateFilters(
    entities: ExtractedEntities,
    implicitRequirements: string[],
    userContext?: UserContext
  ): SearchFilters {
    const filters: SearchFilters = {
      categories: entities.placeTypes,
      amenities: [...new Set([...entities.amenities, ...implicitRequirements])],
      attributes: entities.attributes,
    };

    if (entities.priceRange) {
      filters.priceRange = entities.priceRange;
    }

    if (entities.location) {
      filters.location = entities.location;
    } else if (userContext?.location) {
      filters.location = {
        type: 'relative',
        value: 'near_me',
        coordinates: userContext.location,
      };
      filters.radius = 5000; // 5km default
    }

    // Time-based filters
    if (userContext?.timeOfDay) {
      const hour = parseInt(userContext.timeOfDay.split(':')[0]);
      if (hour >= 7 && hour < 11) {
        filters.openFor = 'breakfast';
      } else if (hour >= 11 && hour < 15) {
        filters.openFor = 'lunch';
      } else if (hour >= 17 && hour < 23) {
        filters.openFor = 'dinner';
      }
    }

    // Urgency-based filters
    if (intent.urgency === 'now') {
      filters.openNow = true;
    }

    return filters;
  }

  private calculateConfidence(intent: QueryIntent, entities: ExtractedEntities): number {
    let confidence = 0.5; // Base confidence

    // Boost if we found place types
    if (entities.placeTypes.length > 0) confidence += 0.2;

    // Boost if we found specific attributes
    if (entities.attributes.length > 0) confidence += 0.15;

    // Boost if we found amenities
    if (entities.amenities.length > 0) confidence += 0.15;

    return Math.min(confidence, 1.0);
  }
}

export default QueryParser;
```

**Step 2: Integrate with API endpoint**

```typescript
// apps/api/src/routes/search.ts

import { Hono } from 'hono';
import QueryParser from '../services/nlp/query-parser';
import SearchEngine from '../services/search-engine';

const search = new Hono();
const queryParser = new QueryParser();
const searchEngine = new SearchEngine();

search.post('/search', async (c) => {
  const { query, location } = await c.req.json();

  // Parse query
  const parsed = await queryParser.parse(query, {
    location,
    timeOfDay: new Date().toTimeString(),
    dayOfWeek: new Date().toLocaleDateString('en-US', { weekday: 'long' }),
  });

  // Execute search
  const results = await searchEngine.search(parsed);

  // Return with explanation
  return c.json({
    query,
    understood: {
      intent: parsed.intent,
      filters: parsed.filters,
      implicit: parsed.implicitRequirements,
    },
    results,
    confidence: parsed.confidence,
  });
});

export default search;
```

**Step 3: Frontend display**

```tsx
// apps/web/src/components/SearchResults.tsx

interface SearchResultsProps {
  query: string;
  understood: {
    intent: QueryIntent;
    filters: SearchFilters;
    implicit: string[];
  };
  results: Place[];
}

export function SearchResults({ query, understood, results }: SearchResultsProps) {
  return (
    <div className="space-y-6">
      {/* Show understanding */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">
          🎯 What I understood:
        </h3>
        <div className="space-y-1 text-sm text-blue-800">
          <p>Looking for: {understood.filters.categories.join(', ')}</p>
          {understood.filters.amenities.length > 0 && (
            <p>With: {understood.filters.amenities.join(', ')}</p>
          )}
          {understood.implicit.length > 0 && (
            <p className="text-xs text-blue-600">
              Also considering: {understood.implicit.join(', ')}
            </p>
          )}
        </div>
        <button className="text-xs text-blue-600 hover:underline mt-2">
          Not quite right? Refine search
        </button>
      </div>

      {/* Results */}
      <div className="space-y-4">
        {results.map((place) => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </div>
    </div>
  );
}
```

---

## 2. Conversational Search Engine

### Problem with Competitors
- Most lack true conversation (each query independent)
- No context retention across turns
- Can't build on previous searches

### Our Superior Approach

```typescript
// apps/api/src/services/conversation/conversation-manager.ts

interface ConversationTurn {
  id: string;
  query: string;
  parsedQuery: ParsedQuery;
  results: Place[];
  userActions: {
    clicked: string[];
    saved: string[];
    dismissed: string[];
  };
  timestamp: Date;
}

class ConversationManager {
  private conversations: Map<string, ConversationTurn[]> = new Map();
  private queryParser: QueryParser;
  private searchEngine: SearchEngine;

  constructor() {
    this.queryParser = new QueryParser();
    this.searchEngine = new SearchEngine();
  }

  async handleQuery(
    sessionId: string,
    query: string,
    userContext: UserContext
  ): Promise<SearchResponse> {
    // Get conversation history
    const history = this.conversations.get(sessionId) || [];

    // Detect if this is a refinement of previous query
    const isRefinement = this.isRefinement(query, history);

    if (isRefinement && history.length > 0) {
      return await this.handleRefinement(sessionId, query, history, userContext);
    } else {
      return await this.handleNewQuery(sessionId, query, userContext);
    }
  }

  private isRefinement(query: string, history: ConversationTurn[]): boolean {
    if (history.length === 0) return false;

    const lastTurn = history[history.length - 1];

    // Check for refinement patterns
    const refinementPatterns = [
      /^(but |with |without |cheaper|expensive|closer|farther|better)/i,
      /^(show me |how about |what about )/i,
      /^(more |less |different |another )/i,
    ];

    return refinementPatterns.some((pattern) => pattern.test(query));
  }

  private async handleRefinement(
    sessionId: string,
    refinementQuery: string,
    history: ConversationTurn[],
    userContext: UserContext
  ): Promise<SearchResponse> {
    const lastTurn = history[history.length - 1];
    const baseFilters = lastTurn.parsedQuery.filters;

    // Parse refinement
    const refinement = await this.parseRefinement(refinementQuery, baseFilters);

    // Merge with base filters
    const mergedFilters = this.mergeFilters(baseFilters, refinement);

    // Execute search with merged filters
    const results = await this.searchEngine.search({
      ...lastTurn.parsedQuery,
      filters: mergedFilters,
    });

    // Learn from user behavior
    const learnedPreferences = this.learnFromHistory(history);
    const personalizedResults = this.applyLearnedPreferences(results, learnedPreferences);

    // Save turn
    const turn: ConversationTurn = {
      id: generateId(),
      query: refinementQuery,
      parsedQuery: { ...lastTurn.parsedQuery, filters: mergedFilters },
      results: personalizedResults,
      userActions: { clicked: [], saved: [], dismissed: [] },
      timestamp: new Date(),
    };

    history.push(turn);
    this.conversations.set(sessionId, history);

    return {
      results: personalizedResults,
      context: {
        isRefinement: true,
        baseQuery: lastTurn.query,
        refinement: refinementQuery,
        appliedFilters: refinement,
      },
      suggestions: this.generateSuggestions(history, personalizedResults),
    };
  }

  private async parseRefinement(
    refinementQuery: string,
    baseFilters: SearchFilters
  ): Promise<Partial<SearchFilters>> {
    const refinement: Partial<SearchFilters> = {};

    // Parse price refinements
    if (/\b(cheap|cheaper|affordable)\b/i.test(refinementQuery)) {
      refinement.priceRange = [1, 2]; // $ to $$
    } else if (/\b(expensive|upscale|fancy)\b/i.test(refinementQuery)) {
      refinement.priceRange = [3, 4]; // $$$ to $$$$
    }

    // Parse distance refinements
    if (/\b(closer|nearby|walking distance)\b/i.test(refinementQuery)) {
      refinement.radius = 1000; // 1km
    } else if (/\b(farther|driving distance)\b/i.test(refinementQuery)) {
      refinement.radius = 10000; // 10km
    }

    // Parse amenity additions
    const amenityMatch = refinementQuery.match(/\b(with|has) ([a-z ]+)/i);
    if (amenityMatch) {
      const amenity = amenityMatch[2].trim();
      refinement.amenities = [...(baseFilters.amenities || []), amenity];
    }

    // Parse amenity removals
    const withoutMatch = refinementQuery.match(/\bwithout ([a-z ]+)/i);
    if (withoutMatch) {
      const amenity = withoutMatch[1].trim();
      refinement.amenities = (baseFilters.amenities || []).filter((a) => a !== amenity);
    }

    return refinement;
  }

  private mergeFilters(
    base: SearchFilters,
    refinement: Partial<SearchFilters>
  ): SearchFilters {
    return {
      ...base,
      ...refinement,
      amenities: refinement.amenities || base.amenities,
    };
  }

  private learnFromHistory(history: ConversationTurn[]): LearnedPreferences {
    const preferences: LearnedPreferences = {
      preferredPriceRange: null,
      preferredDistance: null,
      likedAttributes: [],
    };

    // Analyze clicked places
    const clickedPlaces = history.flatMap((turn) =>
      turn.userActions.clicked.map((id) => turn.results.find((r) => r.id === id))
    ).filter(Boolean);

    if (clickedPlaces.length > 0) {
      // Infer price preference
      const avgPrice = clickedPlaces.reduce((sum, p) => sum + p.priceLevel, 0) / clickedPlaces.length;
      preferences.preferredPriceRange = [Math.floor(avgPrice), Math.ceil(avgPrice)];

      // Infer distance preference
      const avgDistance = clickedPlaces.reduce((sum, p) => sum + p.distance, 0) / clickedPlaces.length;
      preferences.preferredDistance = avgDistance;

      // Infer attribute preferences
      const attributes = clickedPlaces.flatMap((p) => p.attributes);
      preferences.likedAttributes = [...new Set(attributes)];
    }

    return preferences;
  }

  private generateSuggestions(
    history: ConversationTurn[],
    currentResults: Place[]
  ): string[] {
    const suggestions: string[] = [];

    // Suggest common refinements
    if (currentResults.length > 10) {
      suggestions.push('Show only highly rated (4.5+)');
      suggestions.push('Show only nearby (< 1mi)');
    }

    if (currentResults.some((r) => r.priceLevel >= 3)) {
      suggestions.push('Show cheaper options');
    }

    if (currentResults.some((r) => !r.amenities.includes('parking'))) {
      suggestions.push('Only show places with parking');
    }

    return suggestions;
  }
}

export default ConversationManager;
```

---

## 3. Hybrid Search Architecture

### Implementation

```typescript
// apps/api/src/services/search/hybrid-search-engine.ts

class HybridSearchEngine {
  private postgis: PostgresClient;
  private qdrant: QdrantClient;
  private meilisearch: MeiliSearch;

  async search(parsed: ParsedQuery): Promise<SearchResult[]> {
    // Execute searches in parallel
    const [geoResults, semanticResults, keywordResults] = await Promise.all([
      this.geospatialSearch(parsed),
      this.semanticSearch(parsed),
      this.keywordSearch(parsed),
    ]);

    // Fuse results
    const fused = this.fuseResults(
      {
        geo: geoResults,
        semantic: semanticResults,
        keyword: keywordResults,
      },
      {
        geo: 0.35,
        semantic: 0.40,
        keyword: 0.25,
      }
    );

    // Re-rank with ML
    const ranked = await this.mlRanking(fused, parsed);

    return ranked;
  }

  private async geospatialSearch(parsed: ParsedQuery): Promise<Place[]> {
    const { location, radius = 5000 } = parsed.filters;

    const query = `
      SELECT *,
        ST_Distance(
          location::geography,
          ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography
        ) as distance
      FROM places
      WHERE ST_DWithin(
        location::geography,
        ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
        $3
      )
      ORDER BY distance
      LIMIT 100
    `;

    return await this.postgis.query(query, [location.coordinates[1], location.coordinates[0], radius]);
  }

  private async semanticSearch(parsed: ParsedQuery): Promise<Place[]> {
    // Generate embedding for query
    const embedding = await this.generateEmbedding(parsed.originalQuery);

    // Search Qdrant
    const results = await this.qdrant.search('places', {
      vector: embedding,
      limit: 100,
      filter: this.buildQdrantFilter(parsed.filters),
    });

    return results.map((r) => r.payload as Place);
  }

  private fuseResults(
    results: { geo: Place[]; semantic: Place[]; keyword: Place[] },
    weights: { geo: number; semantic: number; keyword: number }
  ): Place[] {
    const scoreMap = new Map<string, { place: Place; score: number }>();

    // Score from geo results
    results.geo.forEach((place, index) => {
      const score = (1 - index / results.geo.length) * weights.geo;
      scoreMap.set(place.id, { place, score });
    });

    // Add semantic scores
    results.semantic.forEach((place, index) => {
      const score = (1 - index / results.semantic.length) * weights.semantic;
      const existing = scoreMap.get(place.id);
      if (existing) {
        existing.score += score;
      } else {
        scoreMap.set(place.id, { place, score });
      }
    });

    // Add keyword scores
    results.keyword.forEach((place, index) => {
      const score = (1 - index / results.keyword.length) * weights.keyword;
      const existing = scoreMap.get(place.id);
      if (existing) {
        existing.score += score;
      } else {
        scoreMap.set(place.id, { place, score });
      }
    });

    // Sort by combined score
    return Array.from(scoreMap.values())
      .sort((a, b) => b.score - a.score)
      .map((item) => ({ ...item.place, fusionScore: item.score }));
  }
}
```

---

## 4. Explainable Ranking System

See COMPETITIVE_ANALYSIS.md Section 6.3 for full implementation.

Key points:
- Generate human-readable explanations
- Show why each result was suggested
- Build user trust through transparency

---

## 5. Mood-Based Discovery

See COMPETITIVE_ANALYSIS.md Section 5.2 - Improvement 4 for full implementation.

---

## 6. Group Decision Engine

See COMPETITIVE_ANALYSIS.md Section 5.2 - Improvement 5 for full implementation.

---

## 7. Predictive Suggestions

See COMPETITIVE_ANALYSIS.md Section 5.2 - Improvement 6 for full implementation.

---

## 8. Offline-First Architecture

See COMPETITIVE_ANALYSIS.md Section 6.3 for full implementation.

---

## 9. Privacy-Preserving Search

See COMPETITIVE_ANALYSIS.md Section 6.4 for full implementation.

---

## 10. Real-Time Personalization

See COMPETITIVE_ANALYSIS.md Section 6.2 for full implementation.

---

## Development Timeline

### Week 1-2: Foundation
- [ ] Set up query parser with OpenAI
- [ ] Implement basic entity extraction
- [ ] Create conversation manager
- [ ] Set up Redis for session management

### Week 3-4: Search Engine
- [ ] Implement geospatial search (PostGIS)
- [ ] Set up Qdrant for semantic search
- [ ] Build hybrid fusion algorithm
- [ ] Add basic ranking

### Week 5-6: Intelligence
- [ ] Add explainable ranking
- [ ] Implement learned preferences
- [ ] Build suggestion engine
- [ ] Add context awareness

### Week 7-8: Advanced Features
- [ ] Mood-based discovery
- [ ] Group search prototype
- [ ] Predictive suggestions
- [ ] Offline mode

### Week 9-10: Polish & Launch
- [ ] UI/UX refinements
- [ ] Performance optimization
- [ ] Testing
- [ ] Beta launch

---

## Testing Strategy

### Unit Tests
```typescript
describe('QueryParser', () => {
  it('should extract work-friendly intent', async () => {
    const query = 'coffee shop where I can work for a few hours';
    const parsed = await queryParser.parse(query);

    expect(parsed.intent.secondary).toBe('work_friendly');
    expect(parsed.implicitRequirements).toContain('wifi');
    expect(parsed.implicitRequirements).toContain('power_outlets');
  });

  it('should detect price refinement', async () => {
    const query = 'show me cheaper options';
    const refinement = await conversationManager.parseRefinement(query, {});

    expect(refinement.priceRange).toEqual([1, 2]);
  });
});
```

### Integration Tests
```typescript
describe('Hybrid Search', () => {
  it('should fuse results from multiple sources', async () => {
    const parsed = await queryParser.parse('italian restaurants near me');
    const results = await searchEngine.search(parsed);

    expect(results.length).toBeGreaterThan(0);
    expect(results[0]).toHaveProperty('fusionScore');
  });
});
```

### E2E Tests
```typescript
describe('Conversational Search Flow', () => {
  it('should refine search across multiple turns', async () => {
    const session = createTestSession();

    // Turn 1
    const response1 = await search('italian restaurants', session);
    expect(response1.results.length).toBeGreaterThan(0);

    // Turn 2
    const response2 = await search('but cheaper', session);
    expect(response2.context.isRefinement).toBe(true);
    expect(response2.results[0].priceLevel).toBeLessThanOrEqual(2);
  });
});
```

---

## Performance Targets

| Metric | Target | How to Achieve |
|--------|--------|----------------|
| Query parsing | < 200ms | Use GPT-4o-mini, cache common patterns |
| Hybrid search | < 300ms | Parallel execution, indexed DB |
| Total response | < 500ms | Aggressive caching, optimize queries |
| Embedding generation | < 100ms | Batch processing, cache embeddings |
| ML ranking | < 50ms | Lightweight model, feature caching |

---

## Monitoring & Observability

```typescript
// Add instrumentation
import { trace, context } from '@opentelemetry/api';

class InstrumentedSearchEngine extends SearchEngine {
  async search(parsed: ParsedQuery): Promise<SearchResult[]> {
    return await trace.getTracer('search').startActiveSpan('hybrid_search', async (span) => {
      span.setAttribute('query', parsed.originalQuery);
      span.setAttribute('filters', JSON.stringify(parsed.filters));

      try {
        const results = await super.search(parsed);
        span.setAttribute('results_count', results.length);
        return results;
      } catch (error) {
        span.recordException(error);
        throw error;
      } finally {
        span.end();
      }
    });
  }
}
```

---

## Next Steps

1. **Start with Query Parser** - Foundation for everything else
2. **Add Conversational Context** - Key differentiator
3. **Build Hybrid Search** - Core search quality
4. **Add Explainability** - Build trust
5. **Layer on Intelligence** - Mood, groups, predictions

Each feature builds on the previous, creating a compounding advantage over competitors.

---

**End of Implementation Guide**
