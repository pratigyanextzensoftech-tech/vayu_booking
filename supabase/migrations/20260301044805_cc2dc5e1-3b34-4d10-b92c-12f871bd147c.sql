
-- Create airports table
CREATE TABLE public.airports (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  airport_name TEXT NOT NULL,
  city_name TEXT NOT NULL,
  country_name TEXT NOT NULL,
  iata_code VARCHAR(10) NOT NULL,
  icao_code VARCHAR(10),
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  timezone VARCHAR(100),
  status SMALLINT NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Unique constraint on iata_code
ALTER TABLE public.airports ADD CONSTRAINT airports_iata_code_unique UNIQUE (iata_code);

-- Indexes
CREATE INDEX idx_airports_iata_code ON public.airports (iata_code);
CREATE INDEX idx_airports_city_name ON public.airports (city_name);
CREATE INDEX idx_airports_airport_name ON public.airports (airport_name);

-- Full text search index using tsvector
CREATE INDEX idx_airports_fulltext ON public.airports USING GIN (
  to_tsvector('english', airport_name || ' ' || city_name || ' ' || country_name)
);

-- Enable RLS
ALTER TABLE public.airports ENABLE ROW LEVEL SECURITY;

-- Public read access
CREATE POLICY "Public can view airports"
  ON public.airports
  FOR SELECT
  USING (status = 1);

-- Admins can manage airports
CREATE POLICY "Admins can manage airports"
  ON public.airports
  FOR ALL
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create a database function for airport search
CREATE OR REPLACE FUNCTION public.search_airports(search_query TEXT, result_limit INT DEFAULT 15)
RETURNS TABLE (
  id BIGINT,
  airport_name TEXT,
  city_name TEXT,
  country_name TEXT,
  iata_code VARCHAR(10),
  icao_code VARCHAR(10),
  latitude DECIMAL(10,8),
  longitude DECIMAL(11,8),
  timezone VARCHAR(100)
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  sanitized_query TEXT;
BEGIN
  -- Sanitize input
  sanitized_query := trim(search_query);
  
  IF length(sanitized_query) < 1 THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT 
    a.id,
    a.airport_name,
    a.city_name,
    a.country_name,
    a.iata_code,
    a.icao_code,
    a.latitude,
    a.longitude,
    a.timezone
  FROM public.airports a
  WHERE a.status = 1
    AND (
      a.iata_code ILIKE sanitized_query || '%'
      OR a.city_name ILIKE '%' || sanitized_query || '%'
      OR a.airport_name ILIKE '%' || sanitized_query || '%'
      OR a.country_name ILIKE '%' || sanitized_query || '%'
      OR (a.icao_code IS NOT NULL AND a.icao_code ILIKE sanitized_query || '%')
    )
  ORDER BY
    CASE WHEN a.iata_code ILIKE sanitized_query || '%' THEN 0
         WHEN a.city_name ILIKE sanitized_query || '%' THEN 1
         WHEN a.airport_name ILIKE sanitized_query || '%' THEN 2
         ELSE 3
    END,
    a.city_name
  LIMIT result_limit;
END;
$$;
