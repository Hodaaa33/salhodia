-- ============================================================
-- SALHODIA ONLINE PHARMACY — PostgreSQL database
-- File 1 of 3: CREATE THE TABLES
--
-- Each table = one CLASS of the system (11 classes).
--   column        = attribute of the class
--   PRIMARY KEY   = the unique id of each object
--   REFERENCES    = a relationship (link) to another class
--
-- Order matters: a table must exist before another table can
-- point to it, so "parent" classes come first.
-- ============================================================

-- Start clean (safe to run this file again)
SET client_min_messages = warning;   -- hide "table does not exist" notes
DROP TABLE IF EXISTS stock_alerts, order_items, orders, customers,
                     testimonials, hero_slides, products, brands,
                     subcategories, categories, store_settings CASCADE;


-- ------------------------------------------------------------
-- 1. StoreSettings — the pharmacy's own details (always 1 row)
-- ------------------------------------------------------------
CREATE TABLE store_settings (
    id                INTEGER      PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name              VARCHAR(100) NOT NULL,
    tagline           VARCHAR(150),
    slogan            VARCHAR(200),
    founded_year      INTEGER,
    phone             VARCHAR(30),
    email             VARCHAR(150),
    address           VARCHAR(200),
    default_currency  VARCHAR(3)   NOT NULL DEFAULT 'USD' CHECK (default_currency IN ('USD', 'LBP')),
    lbp_per_usd       INTEGER      NOT NULL CHECK (lbp_per_usd > 0),
    delivery_fee_usd  NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (delivery_fee_usd >= 0)
);


-- ------------------------------------------------------------
-- 2. Category — Medicine, Skin Care, Hair Care, ...
-- ------------------------------------------------------------
CREATE TABLE categories (
    category_id  VARCHAR(50)  PRIMARY KEY,          -- e.g. 'skin-care'
    name         VARCHAR(100) NOT NULL UNIQUE,
    icon         VARCHAR(50),
    menu_place   VARCHAR(10)  NOT NULL CHECK (menu_place IN ('main', 'dropdown')),
    description  TEXT                                  -- shown on the category's own page
);


-- ------------------------------------------------------------
-- 2b. Subcategory — a smaller group inside a category
--     e.g. Medicine → Pain & Fever, Diabetes, Heart...
--     (Category 1 ──< many Subcategories)
-- ------------------------------------------------------------
CREATE TABLE subcategories (
    subcategory_id  VARCHAR(50)  PRIMARY KEY,         -- e.g. diabetes
    category_id     VARCHAR(50)  NOT NULL REFERENCES categories(category_id),
    name            VARCHAR(100) NOT NULL,
    icon            VARCHAR(50),                      -- picture for the group
    keywords        TEXT,                             -- extra search words (symptoms, ingredients)
    UNIQUE (category_id, name)
);


-- ------------------------------------------------------------
-- 3. Brand — La Roche-Posay, Avène, CeraVe, ...
-- ------------------------------------------------------------
CREATE TABLE brands (
    brand_id   VARCHAR(50)  PRIMARY KEY,            -- e.g. 'avene'
    name       VARCHAR(100) NOT NULL UNIQUE,
    tagline    VARCHAR(150),
    logo_path  VARCHAR(255)                          -- photo, e.g. '/brands/avene.webp'
);


-- ------------------------------------------------------------
-- 4. Product — belongs to ONE category, maybe ONE subcategory,
--    and maybe ONE brand
--    (Category 1 ──< many Products, Subcategory 1 ──< many Products,
--     Brand 1 ──< many Products)
-- ------------------------------------------------------------
CREATE TABLE products (
    product_id             VARCHAR(50)   PRIMARY KEY,   -- e.g. 'sc-2'
    name                   VARCHAR(200)  NOT NULL,
    category_id            VARCHAR(50)   NOT NULL REFERENCES categories(category_id),
    subcategory_id         VARCHAR(50)   REFERENCES subcategories(subcategory_id), -- NULL = no group
    brand_id               VARCHAR(50)   REFERENCES brands(brand_id),   -- NULL = no brand
    price_usd              NUMERIC(10,2) NOT NULL CHECK (price_usd >= 0),
    old_price_usd          NUMERIC(10,2) CHECK (old_price_usd IS NULL OR old_price_usd > price_usd),
    in_stock               BOOLEAN       NOT NULL DEFAULT TRUE,
    requires_prescription  BOOLEAN       NOT NULL DEFAULT FALSE,
    max_per_order          INTEGER       CHECK (max_per_order IS NULL OR max_per_order > 0), -- NULL = no purchase limit
    best_seller_rank       INTEGER       UNIQUE CHECK (best_seller_rank BETWEEN 1 AND 20), -- 1 = best seller, NULL = not in top 20
    image_path             VARCHAR(255),
    description            TEXT                          -- shown on the product's own page
);


-- ------------------------------------------------------------
-- 5. HeroSlide — the big banner at the top of the home page
-- ------------------------------------------------------------
CREATE TABLE hero_slides (
    slide_id      VARCHAR(50)  PRIMARY KEY,
    title_top     VARCHAR(100) NOT NULL,
    title_bottom  VARCHAR(100),
    promo_code    VARCHAR(30),
    perk1         VARCHAR(100),
    perk2         VARCHAR(100),
    icon          VARCHAR(50),
    image_path    VARCHAR(255),                         -- photo on the left of the slide
    bg_color      VARCHAR(7),                           -- colour behind the text, e.g. '#d4ccca'
    go_to_type    VARCHAR(20)  NOT NULL CHECK (go_to_type IN ('offers', 'category', 'brand')),
    go_to_value   VARCHAR(50),                          -- category_id or brand_id
    sort_order    INTEGER      NOT NULL DEFAULT 0
);


-- ------------------------------------------------------------
-- 6. Testimonial — customer reviews on the home page
-- ------------------------------------------------------------
CREATE TABLE testimonials (
    testimonial_id  VARCHAR(50)  PRIMARY KEY,
    customer_name   VARCHAR(100) NOT NULL,
    rating          INTEGER      NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review_text     TEXT         NOT NULL
);


-- ------------------------------------------------------------
-- 7. Customer — people with an account
--    (passwords are NEVER stored as plain text, only a hash)
-- ------------------------------------------------------------
CREATE TABLE customers (
    customer_id    SERIAL       PRIMARY KEY,
    full_name      VARCHAR(100) NOT NULL,
    email          VARCHAR(150) NOT NULL UNIQUE,
    phone          VARCHAR(30),
    password_hash  VARCHAR(255) NOT NULL,
    created_at     TIMESTAMP    NOT NULL DEFAULT NOW()
);


-- ------------------------------------------------------------
-- 8. Order — placed at checkout
--    (Customer 1 ──< many Orders; customer_id NULL = guest order)
-- ------------------------------------------------------------
CREATE TABLE orders (
    order_id           VARCHAR(20)   PRIMARY KEY,       -- e.g. 'SAL-123456'
    customer_id        INTEGER       REFERENCES customers(customer_id),
    full_name          VARCHAR(100)  NOT NULL,
    phone              VARCHAR(30)   NOT NULL,
    address            TEXT          NOT NULL,
    notes              TEXT,
    payment_method     VARCHAR(10)   NOT NULL CHECK (payment_method IN ('cash', 'card')),
    subtotal_usd       NUMERIC(10,2) NOT NULL CHECK (subtotal_usd >= 0),
    delivery_fee_usd   NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_usd          NUMERIC(10,2) NOT NULL CHECK (total_usd >= 0),
    currency_shown     VARCHAR(3)    CHECK (currency_shown IN ('USD', 'LBP')),
    prescription_file  VARCHAR(255),                    -- uploaded ordonnance
    status             VARCHAR(20)   NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending', 'confirmed', 'delivered', 'cancelled')),
    created_at         TIMESTAMP     NOT NULL DEFAULT NOW()
);


-- ------------------------------------------------------------
-- 9. OrderItem — one line of an order (which product, how many)
--    (Order 1 ──< many OrderItems, Product 1 ──< many OrderItems)
--    name + price are copied, so old orders don't change if
--    the product's price changes later.
-- ------------------------------------------------------------
CREATE TABLE order_items (
    order_item_id  SERIAL        PRIMARY KEY,
    order_id       VARCHAR(20)   NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
    product_id     VARCHAR(50)   NOT NULL REFERENCES products(product_id),
    product_name   VARCHAR(200)  NOT NULL,
    quantity       INTEGER       NOT NULL CHECK (quantity > 0),
    unit_price_usd NUMERIC(10,2) NOT NULL CHECK (unit_price_usd >= 0)
);


-- ------------------------------------------------------------
-- 10. StockAlert — "Notify Me": email a customer when an
--     out-of-stock product is available again
--     (Product 1 ──< many StockAlerts)
-- ------------------------------------------------------------
CREATE TABLE stock_alerts (
    alert_id     SERIAL       PRIMARY KEY,
    product_id   VARCHAR(50)  NOT NULL REFERENCES products(product_id) ON DELETE CASCADE,
    email        VARCHAR(150) NOT NULL,
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW(),
    notified_at  TIMESTAMP,                              -- NULL = still waiting
    UNIQUE (product_id, email)                           -- one alert per person per product
);
