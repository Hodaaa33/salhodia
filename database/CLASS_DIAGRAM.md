# Salhodia — Database Classes

The database has **11 classes** (one PostgreSQL table each).
A **class** = a kind of thing the pharmacy needs to remember.
An **attribute** = one piece of information about it (a column).
A **relationship** = how two classes are linked (a `REFERENCES` / foreign key).

## Class diagram

```mermaid
classDiagram
    direction LR

    class StoreSettings {
        +int id  PK
        +string name
        +string phone
        +string email
        +string address
        +string default_currency
        +int lbp_per_usd
        +decimal delivery_fee_usd
    }

    class Category {
        +string category_id  PK
        +string name
        +string icon
        +string menu_place
        +string description
    }

    class Subcategory {
        +string subcategory_id  PK
        +string category_id  FK
        +string name
        +string icon
        +string keywords
    }

    class Brand {
        +string brand_id  PK
        +string name
        +string tagline
        +string logo_path
    }

    class Product {
        +string product_id  PK
        +string name
        +string category_id  FK
        +string subcategory_id  FK
        +string brand_id  FK
        +decimal price_usd
        +decimal old_price_usd
        +bool in_stock
        +bool requires_prescription
        +int max_per_order
        +int best_seller_rank
        +string image_path
        +string description
    }

    class HeroSlide {
        +string slide_id  PK
        +string title_top
        +string title_bottom
        +string promo_code
        +string image_path
        +string bg_color
        +string go_to_type
        +string go_to_value
        +int sort_order
    }

    class Testimonial {
        +string testimonial_id  PK
        +string customer_name
        +int rating
        +string review_text
    }

    class Customer {
        +int customer_id  PK
        +string full_name
        +string email
        +string phone
        +string password_hash
        +datetime created_at
    }

    class Order {
        +string order_id  PK
        +int customer_id  FK
        +string full_name
        +string phone
        +string address
        +string payment_method
        +decimal total_usd
        +string prescription_file
        +string status
        +datetime created_at
    }

    class OrderItem {
        +int order_item_id  PK
        +string order_id  FK
        +string product_id  FK
        +string product_name
        +int quantity
        +decimal unit_price_usd
    }

    class StockAlert {
        +int alert_id  PK
        +string product_id  FK
        +string email
        +datetime created_at
        +datetime notified_at
    }

    Category "1" --> "0..*" Product : contains
    Category "1" --> "0..*" Subcategory : is split into
    Subcategory "0..1" --> "0..*" Product : groups
    Brand "0..1" --> "0..*" Product : makes
    Customer "0..1" --> "0..*" Order : places
    Order "1" *-- "1..*" OrderItem : is made of
    Product "1" --> "0..*" OrderItem : appears in
    Product "1" --> "0..*" StockAlert : waited for by
```

## The relationships in plain words

| Link | Meaning |
| --- | --- |
| Category **1 → many** Product | Every product is in exactly one category (e.g. Skin Care). |
| Category **1 → many** Subcategory | A category can be split into smaller groups (Medicine → Pain & Fever, Diabetes...). |
| Subcategory **1 → many** Product | A medicine belongs to one group, so customers can filter by it. |
| Brand **1 → many** Product | A product can have a brand (e.g. Avène). Medicines may have none. |
| Customer **1 → many** Order | A customer can place many orders. Guests order without an account. |
| Order **1 → many** OrderItem | An order is made of lines: which product, how many, at what price. Deleting an order deletes its lines (composition). |
| Product **1 → many** OrderItem | The same product can be bought in many orders. |
| Product **1 → many** StockAlert | Many people can ask to be emailed when one product is back in stock. |

StoreSettings, HeroSlide and Testimonial stand alone (no links): they are the website's own content.

## Files

| File | What it does |
| --- | --- |
| `01_create_tables.sql` | Creates the 11 tables (the classes) |
| `02_insert_data.sql` | Fills them with the website's current data (made by `make_insert_data.mjs`) |
| `03_example_queries.sql` | 10 example questions to show in a demo |
| `setup_database.ps1` | Does everything in one go |
| `class_diagram.html` | This diagram as a picture — open it in a browser |
