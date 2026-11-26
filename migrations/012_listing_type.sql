-- Whether a listing is for sale or for rent. Run before deploying the code that writes it.
ALTER TABLE properties ADD COLUMN IF NOT EXISTS listing_type text NOT NULL DEFAULT 'sale' CHECK (listing_type IN ('sale', 'rent'));
-- The add-listing form did not save this choice before, so recover rentals from their titles.
UPDATE properties SET listing_type = 'rent' WHERE listing_type = 'sale' AND title ILIKE 'Cho thuê%';
