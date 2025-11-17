import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { config } from '../config/env.js';
import * as schema from './schema.js';

/**
 * PostgreSQL client with connection pooling
 */
const connectionString = config.database.url;

// Create postgres client
export const sql = postgres(connectionString, {
  max: config.server.isProduction ? 10 : 5,
  idle_timeout: 20,
  connect_timeout: 10,
});

/**
 * Drizzle ORM instance
 * Provides type-safe database access
 */
export const db = drizzle(sql, {
  schema,
  logger: config.server.isDevelopment,
});

/**
 * Test database connection
 */
export async function testConnection() {
  try {
    await sql`SELECT 1`;
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
}

/**
 * Close database connection
 * Use for graceful shutdown
 */
export async function closeConnection() {
  await sql.end();
  console.log('Database connection closed');
}

// Export types
export type Database = typeof db;
