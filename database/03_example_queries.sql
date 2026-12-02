-- ============================================================
-- SALHODIA ONLINE PHARMACY — PostgreSQL database
-- File 3 of 3: EXAMPLE QUESTIONS (queries) — good for a demo
-- Each query answers one question the website asks the database.
-- ============================================================

-- Q1. How many rows are in each table?
SELECT 'categories' AS table_name, COUNT(*) FROM categories
UNION ALL SELECT 'subcategories', COUNT(*) FROM subcategories
UNION ALL SELECT 'brands',       COUNT(*) FROM brands
UNION ALL SELECT 'products',     COUNT(*) FROM products
UNION ALL SELECT 'hero_slides',  COUNT(*) FROM hero_slides
UNION ALL SELECT 'testimonials', COUNT(*) FROM testimonials;

-- Q2. All Skin Care products with their brand (JOIN = follow the links)
SELECT p.name AS product, b.name AS brand, p.price_usd
FROM products p
LEFT JOIN brands b ON b.brand_id = p.brand_id
WHERE p.category_id = 'skin-care'
ORDER BY p.price_usd;

-- Q3. The "Offers" page: products on sale, with their % discount
SELECT name,
       old_price_usd,
       price_usd,
       ROUND((old_price_usd - price_usd) / old_price_usd * 100) AS discount_percent
FROM products
WHERE old_price_usd IS NOT NULL
ORDER BY discount_percent DESC;

-- Q4. How many products does each category have?
SELECT c.name AS category, COUNT(p.product_id) AS products
FROM categories c
LEFT JOIN products p ON p.category_id = c.category_id
GROUP BY c.name
ORDER BY products DESC;

-- Q5. Out-of-stock products ("Notify Me" candidates)
SELECT product_id, name FROM products WHERE in_stock = FALSE;

-- Q6. Products that need a prescription (ordonnance)
SELECT product_id, name FROM products WHERE requires_prescription = TRUE;

-- Q7. Prices in LBP, using the exchange rate from store_settings
SELECT p.name,
       p.price_usd,
       ROUND(p.price_usd * s.lbp_per_usd / 1000) * 1000 AS price_lbp
FROM products p
CROSS JOIN store_settings s
ORDER BY p.price_usd DESC
LIMIT 5;

-- Q8. Medicine groups: how many medicines in each, and how many need a prescription
SELECT s.name AS medicine_group,
       COUNT(p.product_id) AS medicines,
       COUNT(*) FILTER (WHERE p.requires_prescription) AS need_prescription
FROM subcategories s
LEFT JOIN products p ON p.subcategory_id = s.subcategory_id
WHERE s.category_id = 'medicine'
GROUP BY s.name
ORDER BY medicines DESC;

-- Q9. The 20 best-selling medicines ("All medicines" on the Medicine page)
SELECT best_seller_rank AS rank, name, price_usd
FROM products
WHERE best_seller_rank IS NOT NULL
ORDER BY best_seller_rank;

-- Q10. Medicines with a purchase limit (most packs per order)
SELECT max_per_order, COUNT(*) AS medicines, STRING_AGG(name, ', ' ORDER BY name) AS examples
FROM products
WHERE max_per_order IS NOT NULL
GROUP BY max_per_order
ORDER BY max_per_order;
