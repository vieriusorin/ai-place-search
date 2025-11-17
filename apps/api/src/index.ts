import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { prettyJSON } from 'hono/pretty-json';

import { config } from './config/env.js';
import { testConnection } from './db/client.js';

/**
 * Create Hono app instance
 */
const app = new Hono();

/**
 * Global Middleware
 */
app.use('*', logger());
app.use('*', prettyJSON());
app.use(
  '*',
  cors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
);

/**
 * Health check endpoint
 */
app.get('/health', async (c) => {
  const dbHealthy = await testConnection();

  return c.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    environment: config.server.env,
    database: dbHealthy ? 'connected' : 'disconnected',
    version: '0.1.0',
  });
});

/**
 * API v1 routes
 */
const api = new Hono();

// Root API info
api.get('/', (c) =>
  c.json({
    name: 'AI Place Search API',
    version: '0.1.0',
    docs: `${config.server.apiUrl}/docs`,
    endpoints: {
      health: '/health',
      search: '/api/search',
      places: '/api/places',
      user: '/api/user',
    },
  })
);

// TODO: Import and mount route handlers
// api.route('/search', searchRoutes);
// api.route('/places', placesRoutes);
// api.route('/user', userRoutes);

// Mount API routes
app.route('/api', api);

/**
 * 404 handler
 */
app.notFound((c) =>
  c.json(
    {
      error: 'Not Found',
      message: 'The requested endpoint does not exist',
      path: c.req.path,
    },
    404
  )
);

/**
 * Error handler
 */
app.onError((err, c) => {
  console.error('Server error:', err);

  return c.json(
    {
      error: 'Internal Server Error',
      message: config.server.isDevelopment ? err.message : 'An unexpected error occurred',
      ...(config.server.isDevelopment && { stack: err.stack }),
    },
    500
  );
});

/**
 * Start server
 */
const port = config.server.port;

console.log(`
╔═══════════════════════════════════════╗
║   AI Place Search API                 ║
║   Environment: ${config.server.env.padEnd(24)}║
║   Port: ${port.toString().padEnd(30)}║
╚═══════════════════════════════════════╝
`);

serve({
  fetch: app.fetch,
  port,
});

console.log(`🚀 Server running on http://localhost:${port}`);
console.log(`📚 API documentation: http://localhost:${port}/api`);
console.log(`💚 Health check: http://localhost:${port}/health\n`);

/**
 * Graceful shutdown
 */
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  process.exit(0);
});

export default app;
