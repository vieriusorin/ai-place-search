import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { sql, db } from './client.js';

/**
 * Run database migrations
 */
async function runMigrations() {
  console.log('🔄 Running database migrations...');

  try {
    await migrate(db, { migrationsFolder: './drizzle' });
    console.log('✅ Migrations completed successfully');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await sql.end();
  }
}

runMigrations();
