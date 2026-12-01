-- ============================================================================
-- MUKARO: IDEMPOTENT SEED 3 AKUN DEMO (STARTER, PRO, ENTERPRISE)
-- Aman dijalankan berulang kali di Supabase SQL Editor tanpa duplikasi data.
-- 1. Pro       : 'kopi-senja' (Paket Pro, Active, Multi-role + Voucher)
-- 2. Starter   : 'demo-starter' (Paket Starter, Trial 14 Hari, Menu & Order Inti)
-- 3. Enterprise: 'demo-enterprise' (Paket Enterprise, Active, max_outlets = 3)
-- ============================================================================

DO $$
DECLARE
  v_starter_id uuid;
  v_starter_cat_drink uuid;
  v_starter_cat_food uuid;

  v_ent_id uuid;
  v_ent_cat_bowl uuid;
  v_ent_cat_drink uuid;
BEGIN
  -- 1. Sinkronisasi Akun Demo PRO ('kopi-senja')
  UPDATE public.stores
  SET
    plan_tier = 'pro',
    subscription_status = 'active',
    staff_pin = COALESCE(NULLIF(staff_pin, ''), '1234'),
    staff_list = '["Budi","Sari","Dimas"]'::jsonb,
    active_staff_name = COALESCE(NULLIF(active_staff_name, ''), 'Budi')
  WHERE slug = 'kopi-senja';

  -- 2. Upsert Akun Demo STARTER ('demo-starter') — Contoh Usaha Retail
  SELECT id INTO v_starter_id FROM public.stores WHERE slug = 'demo-starter' LIMIT 1;

  IF v_starter_id IS NULL THEN
    INSERT INTO public.stores (
      name, slug, tagline, accent_color, order_mode, business_mode, wa_number, show_wa,
      tax_percent, service_percent, is_open, daily_sales_target, cash_drawer_initial,
      staff_pin, staff_list, active_staff_name, plan_tier, max_outlets,
      subscription_status, expired_at
    ) VALUES (
      'Toko Nusantara Retail', 'demo-starter', 'Kebutuhan harian & aksesoris pilihan',
      '#2563EB', 'hybrid', 'retail', '6281234567891', true,
      0, 0, true, 500000, 150000,
      '1234', '["Rina"]'::jsonb, 'Rina', 'starter', 1,
      'trial', NOW() + interval '14 days'
    )
    RETURNING id INTO v_starter_id;
  ELSE
    UPDATE public.stores
    SET
      name = 'Toko Nusantara Retail',
      business_mode = 'retail',
      plan_tier = 'starter',
      subscription_status = 'trial',
      max_outlets = 1,
      staff_pin = '1234',
      staff_list = '["Rina"]'::jsonb,
      active_staff_name = 'Rina'
    WHERE id = v_starter_id;
  END IF;

  -- Kategori & Produk Retail Starter
  SELECT id INTO v_starter_cat_drink FROM public.categories WHERE store_id = v_starter_id AND name = 'Aksesoris' LIMIT 1;
  IF v_starter_cat_drink IS NULL THEN
    INSERT INTO public.categories (store_id, name, sort_order)
    VALUES (v_starter_id, 'Aksesoris', 1) RETURNING id INTO v_starter_cat_drink;
  END IF;

  SELECT id INTO v_starter_cat_food FROM public.categories WHERE store_id = v_starter_id AND name = 'Harian' LIMIT 1;
  IF v_starter_cat_food IS NULL THEN
    INSERT INTO public.categories (store_id, name, sort_order)
    VALUES (v_starter_id, 'Harian', 2) RETURNING id INTO v_starter_cat_food;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menus WHERE store_id = v_starter_id AND name = 'Tumbler Stainless 500ml') THEN
    INSERT INTO public.menus (store_id, category_id, name, description, price, badge, is_available, stock_mode, stock_qty, min_stock)
    VALUES
      (v_starter_id, v_starter_cat_drink, 'Tumbler Stainless 500ml', 'Botol minum tahan panas/dingin hingga 12 jam, bebas BPA.', 75000, 'BESTSELLER', true, 'direct', 24, 5),
      (v_starter_id, v_starter_cat_drink, 'Kabel Type-C Fast Charge', 'Kabel braided 1.5m mendukung pengisian cepat hingga 65W.', 45000, NULL, true, 'direct', 40, 10),
      (v_starter_id, v_starter_cat_food, 'Tote Bag Kanvas Tebal', 'Tas belanja kanvas premium muat laptop 14 inci.', 55000, 'BESTSELLER', true, 'direct', 18, 5),
      (v_starter_id, v_starter_cat_food, 'Notebook A5 Hardcover', 'Buku catatan 160 halaman kertas 100gsm halus untuk kerja/kuliah.', 38000, 'BARU', true, 'direct', 30, 5);
  END IF;

  -- 3. Upsert Akun Demo ENTERPRISE ('demo-enterprise')
  SELECT id INTO v_ent_id FROM public.stores WHERE slug = 'demo-enterprise' LIMIT 1;

  IF v_ent_id IS NULL THEN
    INSERT INTO public.stores (
      name, slug, tagline, accent_color, order_mode, wa_number, show_wa,
      tax_percent, service_percent, is_open, daily_sales_target, cash_drawer_initial,
      staff_pin, staff_list, active_staff_name, plan_tier, max_outlets,
      subscription_status, expired_at, show_banner, banner_title, banner_subtitle
    ) VALUES (
      'Senja Group Food Court', 'demo-enterprise', 'Multi-tenant & cabang terintegrasi',
      '#0F766E', 'hybrid', '6281234567892', true,
      10, 5, true, 5000000, 1000000,
      '1234', '["Andi","Dewi","Raka","Siti"]'::jsonb, 'Andi', 'enterprise', 3,
      'active', NOW() + interval '365 days', true, 'Promo Multi-Tenant Hemat 15%', 'Berlaku untuk pesanan Dine-in & Take Away di seluruh tenant.'
    )
    RETURNING id INTO v_ent_id;
  ELSE
    UPDATE public.stores
    SET
      plan_tier = 'enterprise',
      subscription_status = 'active',
      max_outlets = 3,
      staff_pin = '1234',
      staff_list = '["Andi","Dewi","Raka","Siti"]'::jsonb,
      active_staff_name = 'Andi'
    WHERE id = v_ent_id;
  END IF;

  SELECT id INTO v_ent_cat_bowl FROM public.categories WHERE store_id = v_ent_id AND name = 'Rice Bowl' LIMIT 1;
  IF v_ent_cat_bowl IS NULL THEN
    INSERT INTO public.categories (store_id, name, sort_order)
    VALUES (v_ent_id, 'Rice Bowl', 1) RETURNING id INTO v_ent_cat_bowl;
  END IF;

  SELECT id INTO v_ent_cat_drink FROM public.categories WHERE store_id = v_ent_id AND name = 'Beverages' LIMIT 1;
  IF v_ent_cat_drink IS NULL THEN
    INSERT INTO public.categories (store_id, name, sort_order)
    VALUES (v_ent_id, 'Beverages', 2) RETURNING id INTO v_ent_cat_drink;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.menus WHERE store_id = v_ent_id AND name = 'Beef Yakiniku Bowl') THEN
    INSERT INTO public.menus (store_id, category_id, name, description, price, ojol_price, badge, is_available, stock_mode, stock_qty, min_stock)
    VALUES
      (v_ent_id, v_ent_cat_bowl, 'Beef Yakiniku Bowl', 'Irisan daging sapi panggang saus yakiniku dengan nasi pulen.', 45000, 52000, 'BESTSELLER', true, 'direct', 30, 5),
      (v_ent_id, v_ent_cat_drink, 'Signature Matcha Oat', 'Matcha Uji ceremonial dengan oat milk creamy.', 32000, 38000, 'PROMO', true, 'direct', 25, 5);
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.vouchers WHERE store_id = v_ent_id AND code = 'GROUP15') THEN
    INSERT INTO public.vouchers (store_id, code, discount_type, discount_value, min_order, is_active, show_in_customer_bar)
    VALUES (v_ent_id, 'GROUP15', 'percent', 15, 50000, true, true);
  END IF;
END $$;
