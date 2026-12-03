-- Keep booking snapshots intact; remove only unclaimed catalog fixtures.
DELETE FROM bela_studios
WHERE id IN (
  'crown-and-coil',
  'maison-mauve',
  'soft-focus-beauty',
  'golden-hour-glam'
)
AND owner_user_id IS NULL;

ALTER TABLE bela_studios
  ALTER COLUMN rating SET DEFAULT 0;
