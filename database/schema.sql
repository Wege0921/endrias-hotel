-- PostgreSQL Database Schema for Endrias Hotel
-- Generated for database migration

-- Create database (run this separately)
-- CREATE DATABASE endrias_hotel;

-- Enable UUID extension for unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Menu Categories Table
CREATE TABLE IF NOT EXISTS menu_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Menu Items Table
CREATE TABLE IF NOT EXISTS menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    category_id UUID REFERENCES menu_categories(id) ON DELETE CASCADE,
    name VARCHAR(200) NOT NULL,
    price VARCHAR(50) NOT NULL,
    description TEXT,
    weight VARCHAR(50),
    preparation VARCHAR(100),
    sides TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contact Information Table
CREATE TABLE IF NOT EXISTS contact_info (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    hotel_name VARCHAR(200) DEFAULT 'Endrias Hotel',
    address TEXT NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Social Links Table
CREATE TABLE IF NOT EXISTS social_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    platform VARCHAR(50) NOT NULL,
    url TEXT NOT NULL,
    icon VARCHAR(100) NOT NULL,
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bank Accounts Table
CREATE TABLE IF NOT EXISTS bank_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bank_name VARCHAR(200) NOT NULL,
    account_number VARCHAR(100) NOT NULL,
    account_holder VARCHAR(200) NOT NULL,
    qr_code_url TEXT,
    is_active BOOLEAN DEFAULT true,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Developer Information Table
CREATE TABLE IF NOT EXISTS developer_info (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(200) NOT NULL,
    url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Analytics Events Table
CREATE TABLE IF NOT EXISTS analytics_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_type VARCHAR(50) NOT NULL, -- 'menu_view', 'payment_view', 'contact_view', etc.
    event_data JSONB,
    user_ip VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Popular Items Table (for analytics)
CREATE TABLE IF NOT EXISTS popular_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID REFERENCES menu_items(id) ON DELETE CASCADE,
    view_count INTEGER DEFAULT 0,
    last_viewed TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_menu_items_category_id ON menu_items(category_id);
CREATE INDEX IF NOT EXISTS idx_menu_items_is_active ON menu_items(is_active);
CREATE INDEX IF NOT EXISTS idx_social_links_is_active ON social_links(is_active);
CREATE INDEX IF NOT EXISTS idx_bank_accounts_is_active ON bank_accounts(is_active);
CREATE INDEX IF NOT EXISTS idx_analytics_events_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON analytics_events(created_at);
CREATE INDEX IF NOT EXISTS idx_popular_items_view_count ON popular_items(view_count DESC);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_menu_categories_updated_at BEFORE UPDATE ON menu_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_menu_items_updated_at BEFORE UPDATE ON menu_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_contact_info_updated_at BEFORE UPDATE ON contact_info FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_social_links_updated_at BEFORE UPDATE ON social_links FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bank_accounts_updated_at BEFORE UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_developer_info_updated_at BEFORE UPDATE ON developer_info FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_popular_items_updated_at BEFORE UPDATE ON popular_items FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert initial data
INSERT INTO menu_categories (name, title, description) VALUES
('beef', 'Beef Specialties', 'Premium beef dishes prepared to perfection'),
('chicken', 'Chicken Dishes', 'Fresh chicken preparations'),
('ethiopian', 'Ethiopian Cuisine', 'Traditional Ethiopian favorites'),
('pasta', 'Pasta & Italian', 'Italian pasta specialties'),
('pizza', 'Pizza', 'Wood-fired pizza selections'),
('seafood', 'Seafood', 'Fresh seafood dishes'),
('vegetarian', 'Vegetarian', 'Vegetarian and vegan options'),
('desserts', 'Desserts', 'Sweet endings to your meal'),
('beverages', 'Beverages', 'Refreshing drinks and cocktails'),
('appetizers', 'Appetizers', 'Start your meal right')
ON CONFLICT (name) DO NOTHING;

-- Insert initial contact info
INSERT INTO contact_info (hotel_name, address, phone, email) VALUES
('Endrias Hotel', 'Wolita Soddo, Ethiopia', '+251 123 456 789', 'info@endriashotel.com')
ON CONFLICT DO NOTHING;

-- Insert initial social links
INSERT INTO social_links (platform, url, icon, sort_order) VALUES
('Facebook', 'https://facebook.com/endriashotel', 'fab fa-facebook', 1),
('Instagram', 'https://instagram.com/endriashotel', 'fab fa-instagram', 2),
('Twitter', 'https://twitter.com/endriashotel', 'fab fa-twitter', 3),
('LinkedIn', 'https://linkedin.com/company/endriashotel', 'fab fa-linkedin', 4)
ON CONFLICT DO NOTHING;

-- Insert initial bank accounts
INSERT INTO bank_accounts (bank_name, account_number, account_holder, qr_code_url, sort_order) VALUES
('Commercial Bank of Ethiopia', '1000157421895', 'Endrias Hotel', 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=1000157421895', 1),
('Abyssinia Bank', '36949333', 'Endrias Hotel', 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=36949333', 2),
('Wogagen Bank', '5000998877665', 'Endrias Hotel', 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=5000998877665', 3),
('Anbessa Bank', '00100000070', 'Endrias Hotel', 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=00100000070', 4)
ON CONFLICT DO NOTHING;

-- Insert initial developer info
INSERT INTO developer_info (name, url) VALUES
('Endrias Developer', 'https://endrias-developer.com')
ON CONFLICT DO NOTHING;
