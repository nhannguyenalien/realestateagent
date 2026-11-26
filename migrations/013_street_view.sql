-- Optional Google Street View embed address for a listing.
ALTER TABLE properties ADD COLUMN IF NOT EXISTS street_view_url text;
