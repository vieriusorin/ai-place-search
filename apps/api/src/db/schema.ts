import { pgTable, uuid, varchar, text, timestamp, jsonb, integer, decimal, boolean, index } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { createId } from '@paralleldrive/cuid2';

/**
 * Users table
 * Stores user accounts and preferences
 */
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }),
  avatarUrl: text('avatar_url'),

  // User preferences (stored as JSON)
  preferences: jsonb('preferences').$type<{
    dietaryRestrictions?: string[];
    budgetPreference?: number; // 1-4
    accessibilityNeeds?: string[];
    favoriteCuisines?: string[];
    preferredCategories?: Record<string, number>; // category -> preference score
  }>().default({}),

  tier: varchar('tier', { length: 50 }).notNull().default('free'), // free, pro, business

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/**
 * Places table
 * Core table for all place data with PostGIS support
 */
export const places = pgTable('places', {
  id: uuid('id').primaryKey().defaultRandom(),
  externalId: varchar('external_id', { length: 255 }).unique(), // From Mapbox/Google

  // Basic info
  name: varchar('name', { length: 255 }).notNull(),
  category: varchar('category', { length: 100 }),
  address: text('address'),

  // Location (PostGIS geography type)
  // Format: POINT(longitude latitude)
  location: text('location').notNull(), // geography(POINT, 4326)

  // Ratings & pricing
  rating: decimal('rating', { precision: 2, scale: 1 }),
  reviewCount: integer('review_count').default(0),
  priceLevel: integer('price_level'), // 1-4

  // Contact
  phone: varchar('phone', { length: 50 }),
  website: text('website'),

  // Hours (stored as JSON)
  hours: jsonb('hours').$type<{
    [key: string]: { open: string; close: string }[];
  }>(),

  // Amenities & attributes
  amenities: text('amenities').array(), // ['wifi', 'parking', 'outdoor_seating']
  attributes: text('attributes').array(), // ['quiet', 'cozy', 'romantic']

  // Media
  photos: text('photos').array(),

  // Search optimization
  description: text('description'),
  searchVector: text('search_vector'), // For full-text search

  // Metadata
  verified: boolean('verified').default(false),
  active: boolean('active').default(true),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
}, (table) => ({
  // Spatial index for location queries
  locationIdx: index('places_location_idx').using('gist', sql`location::geography`),
  // Category index for filtering
  categoryIdx: index('places_category_idx').on(table.category),
  // Name index for text search
  nameIdx: index('places_name_idx').on(table.name),
}));

/**
 * Search history table
 * Tracks user searches for analytics and personalization
 */
export const searches = pgTable('searches', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),

  // Query data
  query: text('query').notNull(),
  parsedIntent: jsonb('parsed_intent').$type<{
    primary: string;
    secondary?: string;
    urgency: string;
    mood?: string;
  }>(),
  filters: jsonb('filters'),

  // Location at time of search
  location: text('location'), // geography(POINT, 4326)

  // Results
  resultsCount: integer('results_count'),
  clickedPlaceId: uuid('clicked_place_id').references(() => places.id),

  // Session tracking
  sessionId: varchar('session_id', { length: 50 }),

  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userIdx: index('searches_user_idx').on(table.userId),
  sessionIdx: index('searches_session_idx').on(table.sessionId),
}));

/**
 * Favorites table
 * User-saved places
 */
export const favorites = pgTable('favorites', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  placeId: uuid('place_id').notNull().references(() => places.id, { onDelete: 'cascade' }),

  notes: text('notes'),
  tags: text('tags').array(),

  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userPlaceIdx: index('favorites_user_place_idx').on(table.userId, table.placeId),
}));

/**
 * Collections table
 * User-created collections of places
 */
export const collections = pgTable('collections', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),

  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  isPublic: boolean('is_public').default(false),

  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

/**
 * Collection places (many-to-many)
 */
export const collectionPlaces = pgTable('collection_places', {
  collectionId: uuid('collection_id').notNull().references(() => collections.id, { onDelete: 'cascade' }),
  placeId: uuid('place_id').notNull().references(() => places.id, { onDelete: 'cascade' }),

  addedAt: timestamp('added_at').notNull().defaultNow(),
}, (table) => ({
  collectionPlaceIdx: index('collection_places_idx').on(table.collectionId, table.placeId),
}));

/**
 * Reviews table
 * Cached and aggregated reviews from various sources
 */
export const reviews = pgTable('reviews', {
  id: uuid('id').primaryKey().defaultRandom(),
  placeId: uuid('place_id').notNull().references(() => places.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'set null' }),

  rating: integer('rating').notNull(), // 1-5
  text: text('text'),

  // AI-generated insights
  sentiment: decimal('sentiment', { precision: 3, scale: 2 }), // -1 to 1
  aspects: jsonb('aspects').$type<{
    food?: number;
    service?: number;
    ambiance?: number;
    value?: number;
  }>(),

  // Source
  source: varchar('source', { length: 50 }).default('internal'), // internal, google, yelp
  externalId: varchar('external_id', { length: 255 }),

  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  placeIdx: index('reviews_place_idx').on(table.placeId),
}));

/**
 * Conversation sessions table
 * Tracks conversational search sessions for context
 */
export const conversationSessions = pgTable('conversation_sessions', {
  id: varchar('id', { length: 50 }).primaryKey().$defaultFn(() => createId()),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }),

  // Session data
  turns: jsonb('turns').$type<Array<{
    query: string;
    parsedQuery: any;
    results: string[]; // place IDs
    userActions: {
      clicked: string[];
      saved: string[];
      dismissed: string[];
    };
    timestamp: string;
  }>>().default([]),

  // Learned preferences from this session
  learnedPreferences: jsonb('learned_preferences').$type<{
    preferredPriceRange?: [number, number];
    preferredDistance?: number;
    likedAttributes?: string[];
  }>(),

  expiresAt: timestamp('expires_at').notNull(), // Auto-delete after 24 hours
  createdAt: timestamp('created_at').notNull().defaultNow(),
}, (table) => ({
  userIdx: index('conversation_sessions_user_idx').on(table.userId),
  expiresIdx: index('conversation_sessions_expires_idx').on(table.expiresAt),
}));

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Place = typeof places.$inferSelect;
export type NewPlace = typeof places.$inferInsert;

export type Search = typeof searches.$inferSelect;
export type NewSearch = typeof searches.$inferInsert;

export type Favorite = typeof favorites.$inferSelect;
export type NewFavorite = typeof favorites.$inferInsert;

export type Collection = typeof collections.$inferSelect;
export type NewCollection = typeof collections.$inferInsert;

export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;

export type ConversationSession = typeof conversationSessions.$inferSelect;
export type NewConversationSession = typeof conversationSessions.$inferInsert;
