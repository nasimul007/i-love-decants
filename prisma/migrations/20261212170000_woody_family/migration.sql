-- The family is called "Woody", not "Woods". Renames the category (keeps its id, hidden flag and order),
-- moves its perfumes and any sale on it.
UPDATE "Category" SET "name" = 'Woody' WHERE "name" = 'Woods' AND NOT EXISTS (SELECT 1 FROM "Category" WHERE "name" = 'Woody');
DELETE FROM "Category" WHERE "name" = 'Woods';
UPDATE "Product" SET "family" = 'Woody' WHERE lower(trim("family")) IN ('woods', 'woody');
UPDATE "Sale" SET "target" = 'family:woody' WHERE "target" = 'family:woods';
