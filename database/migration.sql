-- Migration Script: Data Import from In-Memory to PostgreSQL
-- This script migrates existing data from the in-memory storage to PostgreSQL

-- Import Menu Data
DO $$
DECLARE
    category_record RECORD;
    item_data JSON;
    item_record RECORD;
BEGIN
    -- Import menu categories and items from existing data
    -- This would be executed with actual data from the in-memory storage
    
    -- Example: Import beef category
    INSERT INTO menu_categories (name, title, description) 
    VALUES ('beef', 'Beef Specialties', 'Premium beef dishes prepared to perfection')
    ON CONFLICT (name) DO UPDATE SET
        title = EXCLUDED.title,
        description = EXCLUDED.description,
        updated_at = CURRENT_TIMESTAMP;
    
    -- Import sample menu items for beef category
    INSERT INTO menu_items (category_id, name, price, description, weight, preparation, sides, sort_order)
    SELECT 
        c.id,
        'Festive beef tenderloin',
        'ETB 850',
        'Premium tenderloin with special herbs and spices',
        '400g',
        'Grilled to perfection',
        'Rice, vegetables, sauce',
        1
    FROM menu_categories c WHERE c.name = 'beef'
    ON CONFLICT DO NOTHING;
    
    -- Add more menu items as needed...
END $$;

-- Verify data import
SELECT 
    (SELECT COUNT(*) FROM menu_categories) as categories_count,
    (SELECT COUNT(*) FROM menu_items) as items_count,
    (SELECT COUNT(*) FROM contact_info) as contact_count,
    (SELECT COUNT(*) FROM social_links) as social_count,
    (SELECT COUNT(*) FROM bank_accounts) as bank_count,
    (SELECT COUNT(*) FROM developer_info) as developer_count;
