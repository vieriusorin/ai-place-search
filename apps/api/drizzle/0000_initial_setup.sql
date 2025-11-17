-- Enable PostGIS extension for geospatial queries
CREATE EXTENSION IF NOT EXISTS postgis;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Note: Drizzle will generate the table schemas
-- This file contains PostGIS-specific setup

-- Create custom geography type for locations (if not using text)
-- We're using text in schema and casting to geography for now

-- Create function to calculate distance between two points
CREATE OR REPLACE FUNCTION calculate_distance(
  point1 geography,
  point2 geography
) RETURNS numeric AS $$
BEGIN
  RETURN ST_Distance(point1, point2);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create function to find places within radius
CREATE OR REPLACE FUNCTION places_within_radius(
  center_lat numeric,
  center_lon numeric,
  radius_meters integer
) RETURNS TABLE (
  place_id uuid,
  place_name varchar,
  distance_meters numeric
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    id as place_id,
    name as place_name,
    ST_Distance(
      location::geography,
      ST_SetSRID(ST_MakePoint(center_lon, center_lat), 4326)::geography
    ) as distance_meters
  FROM places
  WHERE ST_DWithin(
    location::geography,
    ST_SetSRID(ST_MakePoint(center_lon, center_lat), 4326)::geography,
    radius_meters
  )
  AND active = true
  ORDER BY distance_meters;
END;
$$ LANGUAGE plpgsql STABLE;

-- Create index for full-text search (for when we add search_vector)
-- Will be populated later via triggers or manual updates

-- Cleanup function for expired conversation sessions
CREATE OR REPLACE FUNCTION cleanup_expired_sessions()
RETURNS void AS $$
BEGIN
  DELETE FROM conversation_sessions
  WHERE expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- Create a scheduled job to cleanup sessions (requires pg_cron or manual cron)
-- For now, we'll run this manually or via app logic
