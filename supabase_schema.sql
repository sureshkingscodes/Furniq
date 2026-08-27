-- ========================================================
-- FURNIQ E-COMMERCE DATABASE SCHEMA FOR SUPABASE
-- Run these SQL statements directly in your Supabase SQL Editor
-- ========================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- --------------------------------------------------------
-- 1. CATEGORIES TABLE
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed Categories
INSERT INTO public.categories (name, slug) VALUES
('Client Table', 'client-table'),
('Conference Table', 'conference-table'),
('Dining Table', 'dining-table'),
('Office Table', 'office-table')
ON CONFLICT (name) DO NOTHING;

-- --------------------------------------------------------
-- 2. PRODUCTS TABLE
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    original_price NUMERIC(10, 2),
    purchase_price NUMERIC(10, 2),
    rating NUMERIC(3, 2) DEFAULT 5.0,
    reviews INTEGER DEFAULT 0,
    image TEXT NOT NULL,
    description TEXT,
    material VARCHAR(255),
    dimensions VARCHAR(100),
    in_stock BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed Products matching local assets
INSERT INTO public.products (id, name, category, price, original_price, rating, reviews, image, description, material, dimensions, in_stock) VALUES
('ct-01', 'Executive Lounge Client Table', 'Client Table', 24999.00, 29999.00, 4.9, 38, '/images/Client Table/Image 1.jpg', 'Minimalist solid oak client reception table designed for modern corporate meeting lounges and guest consultation areas.', 'Solid White Oak & Brushed Brass Accent', '120cm x 70cm x 45cm', true),
('ct-02', 'Aura Glass Client Meeting Table', 'Client Table', 32500.00, 38000.00, 4.8, 24, '/images/Client Table/Image 2.jpg', 'Tempered smoked glass tabletop supported by sculpted powder-coated steel legs, perfect for executive client discussions.', 'Tempered Smoked Glass & Steel Frame', '140cm x 80cm x 75cm', true),
('ct-03', 'Nordic Craft Client Coffee Table', 'Client Table', 18999.00, 22500.00, 4.7, 42, '/images/Client Table/Image 3.jpg', 'Scandi-inspired round client coffee table crafted from sustainable teakwood with smooth chamfered edges.', 'Premium Teakwood with Matte Varnish', '90cm Diameter x 42cm Height', true),

('conf-01', 'Grand Summit 12-Seater Conference Table', 'Conference Table', 89999.00, 105000.00, 5.0, 19, '/images/Conference Table/Image 1.jpg', 'Expansive boardroom table with built-in cable management channels and premium walnut veneer finish.', 'American Walnut Veneer & Heavy-duty Steel Base', '360cm x 140cm x 76cm', true),
('conf-02', 'Vanguard Modular Conference Table', 'Conference Table', 64500.00, 75000.00, 4.8, 31, '/images/Conference Table/Image 2.jpg', 'Versatile modular conference table designed for agile team standups, board meetings, and collaborative workshops.', 'High-Density Engineered Wood & Anodized Aluminum', '280cm x 120cm x 75cm', true),
('conf-03', 'Apex Oval Executive Conference Suite', 'Conference Table', 78000.00, 89000.00, 4.9, 27, '/images/Conference Table/Image 3.jpg', 'Elegant oval shape fosters seamless communication. Features dual pop-up power and media connectivity modules.', 'Mahogany Hardwood & Matte Black Metal Legs', '300cm x 130cm x 75cm', true),

('dt-01', 'Artisan Solid Teak 6-Seater Dining Table', 'Dining Table', 42999.00, 49999.00, 4.9, 56, '/images/Dining Table/Image 1.jpg', 'Handcrafted solid teak dining table designed to be the warm center of family gatherings and dinner parties.', '100% Solid Plantation Teakwood', '180cm x 90cm x 76cm', true),
('dt-02', 'Carrara Marble Top Dining Table', 'Dining Table', 58500.00, 68000.00, 4.9, 48, '/images/Dining Table/Image 2.jpg', 'Opulux genuine marble dining surface sitting on geometric rose gold stainless steel pedestal framework.', 'Italian White Carrara Marble & Rose Gold Stainless Steel', '200cm x 100cm x 76cm', true),
('dt-03', 'Rustic Loft Oak Extension Dining Table', 'Dining Table', 37999.00, 44000.00, 4.7, 33, '/images/Dining Table/Image 4.jpg', 'Expandable dining table featuring natural wood grain textures and smooth sliding extension mechanism.', 'European White Oak & Black Cast Iron Supports', '160-220cm x 90cm x 75cm', true),

('ot-01', 'ErgoPro Electric Height Adjustable Office Desk', 'Office Table', 34999.00, 39999.00, 4.9, 64, '/images/Office Table/Image 1.jpg', 'Motorized sit-stand ergonomic desk with 4 memory presets, quiet dual motors, and integrated cable tray.', 'Laminated Birch Wood & Dual-Motor Steel Frame', '150cm x 75cm x 65-125cm', true),
('ot-02', 'Stature CEO Executive Office Workstation', 'Office Table', 52000.00, 61000.00, 4.8, 41, '/images/Office Table/Image 2.jpg', 'L-shaped luxury executive desk with integrated file cabinet drawers, leatherette inlay, and privacy panel.', 'Smoked Walnut & Matte Charcoal Steel Accent', '180cm x 160cm x 75cm', true),
('ot-03', 'Studio Minimalist Writing & Laptop Desk', 'Office Table', 15999.00, 19500.00, 4.6, 29, '/images/Office Table/Image 3.jpg', 'Compact home office desk featuring soft-close organizer drawers and sleek cable pass-through grommet.', 'Engineered Wood Veneer & Powder-Coated Metal Legs', '120cm x 60cm x 75cm', true)
ON CONFLICT (id) DO UPDATE SET
name = EXCLUDED.name,
price = EXCLUDED.price,
image = EXCLUDED.image;

-- --------------------------------------------------------
-- 3. PROFILES TABLE (Linked with Supabase Auth)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL,
    full_name VARCHAR(255),
    phone VARCHAR(50),
    avatar_url TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trigger to auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- --------------------------------------------------------
-- 4. ORDERS & ORDER ITEMS TABLES
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
    id VARCHAR(100) PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    total_amount NUMERIC(10, 2) NOT NULL,
    payment_id VARCHAR(255),
    payment_status VARCHAR(50) DEFAULT 'PAID',
    shipping_address JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id VARCHAR(100) REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id VARCHAR(50) REFERENCES public.products(id),
    quantity INTEGER NOT NULL,
    price NUMERIC(10, 2) NOT NULL
);

-- --------------------------------------------------------
-- 5. ROW LEVEL SECURITY (RLS) POLICIES
-- --------------------------------------------------------
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Products: Everyone can read, authenticated/anon can insert/update for Admin panel
CREATE POLICY "Public Read Products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admin Insert Products" ON public.products FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin Update Products" ON public.products FOR UPDATE USING (true);
CREATE POLICY "Admin Delete Products" ON public.products FOR DELETE USING (true);

-- Categories: Everyone can read, authenticated/anon can insert for Admin panel
CREATE POLICY "Public Read Categories" ON public.categories FOR SELECT USING (true);
CREATE POLICY "Admin Insert Categories" ON public.categories FOR INSERT WITH CHECK (true);

-- Profiles: Users can view & update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Orders: Users can view their own orders & insert new orders
CREATE POLICY "Users view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id OR user_id IS NULL);
CREATE POLICY "Anyone can create order" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Anyone can insert order items" ON public.order_items FOR INSERT WITH CHECK (true);
