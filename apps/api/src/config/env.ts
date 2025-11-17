import { z } from 'zod';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

/**
 * Environment variable schema with validation
 * This ensures all required config is present and valid
 */
const envSchema = z.object({
  // Server
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('3001'),
  API_URL: z.string().url().default('http://localhost:3001'),

  // Database
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),

  // External APIs
  MAPBOX_API_KEY: z.string().min(1),
  OPENAI_API_KEY: z.string().min(1),
  QDRANT_URL: z.string().url().optional(),
  QDRANT_API_KEY: z.string().optional(),

  // Auth (for future use)
  CLERK_SECRET_KEY: z.string().optional(),

  // Feature Flags
  ENABLE_RATE_LIMITING: z.string().default('true'),
  ENABLE_CACHING: z.string().default('true'),
});

/**
 * Parse and validate environment variables
 */
function validateEnv() {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors.map((err) => err.path.join('.')).join(', ');
      throw new Error(`Missing or invalid environment variables: ${missingVars}`);
    }
    throw error;
  }
}

export const env = validateEnv();

/**
 * Typed environment configuration
 */
export const config = {
  server: {
    env: env.NODE_ENV,
    port: parseInt(env.PORT, 10),
    apiUrl: env.API_URL,
    isDevelopment: env.NODE_ENV === 'development',
    isProduction: env.NODE_ENV === 'production',
    isTest: env.NODE_ENV === 'test',
  },
  database: {
    url: env.DATABASE_URL,
    redis: env.REDIS_URL,
  },
  apis: {
    mapbox: env.MAPBOX_API_KEY,
    openai: env.OPENAI_API_KEY,
    qdrant: {
      url: env.QDRANT_URL,
      apiKey: env.QDRANT_API_KEY,
    },
  },
  features: {
    rateLimiting: env.ENABLE_RATE_LIMITING === 'true',
    caching: env.ENABLE_CACHING === 'true',
  },
} as const;
