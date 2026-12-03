-- ============================================================================
-- MUKARO: IDEMPOTENT SEED AKUN DEMO F&B + 30-DAY TRANSACTIONS
-- Aman dijalankan berulang kali di Supabase SQL Editor tanpa duplikasi data.
--
-- Catatan:
-- - 'kopi-senja' (Paket Pro) TIDAK DIUBAH / TIDAK DIRESET (dipertahankan penuh).
-- - Akun yang di-seed / disinkronkan penuh:
--   1. 'demo-starter'       (Kedai Nusantara — Starter, Trial 14 hari, 9 menu)
--   2. 'demo-enterprise'    (Senja Group Food Court — Enterprise utama, 10 menu)
--   3. 'demo-enterprise-2'  (Senja Express Kemang — Cabang 2 Enterprise, 8 menu)
--   4. 'demo-enterprise-3'  (Senja Bistro Bandung — Cabang 3 Enterprise, 8 menu)
-- ============================================================================

CREATE OR REPLACE FUNCTION pg_temp.seed_demo_orders_30d(
  p_store_id uuid,
  p_prefix text,
  p_tax_percent numeric,
  p_service_percent numeric,
  p_cashiers text[],
  p_menu_ids uuid[],
  p_menu_names text[],
  p_menu_prices numeric[],
  p_menu_ojol_prices numeric[]
) RETURNS void
LANGUAGE plpgsql
AS $$
DECLARE
  v_day int;
  v_seq int;
  v_order_count int;
  v_day_date date;
  v_dow int;
  v_is_weekend boolean;
  v_hour int;
  v_minute int;
  v_created_at timestamptz;
  v_order_id uuid;
  v_order_number text;
  v_roll numeric;
  v_payment_method text;
  v_order_type text;
  v_order_source text;
  v_order_status text;
  v_payment_status text;
  v_table_number text;
  v_cashier text;
  v_customer text;
  v_customers text[] := ARRAY[
    'Andi Pratama', 'Budi Santoso', 'Citra Lestari', 'Dewi Anggraini',
    'Eko Saputra', 'Fitri Rahma', 'Gilang Ramadhan', 'Hana Permata',
    'Indra Wijaya', 'Joko Susilo', 'Kartika Sari', 'Lukman Hakim',
    'Maya Putri', 'Nadia Kusuma', 'Oky Setiawan', 'Putri Amelia'
  ];
  v_menu_count int;
  v_item_count int;
  v_i int;
  v_m_idx int;
  v_qty int;
  v_unit_price numeric;
  v_line_sub numeric;
  v_subtotal numeric;
  v_discount numeric;
  v_tax numeric;
  v_service numeric;
  v_total numeric;
BEGIN
  v_menu_count := COALESCE(array_length(p_menu_ids, 1), 0);
  IF v_menu_count = 0 THEN
    RETURN;
  END IF;

  FOR v_day IN REVERSE 29..0 LOOP
    v_day_date := (CURRENT_TIMESTAMP AT TIME ZONE 'Asia/Jakarta')::date - v_day;
    v_dow := EXTRACT(DOW FROM v_day_date)::int;
    v_is_weekend := (v_dow IN (0, 5, 6));
    v_order_count := CASE WHEN v_is_weekend THEN 10 + (v_day % 4) ELSE 7 + (v_day % 3) END;

    FOR v_seq IN 1..v_order_count LOOP
      v_hour := 9 + ((v_seq * 3 + v_day) % 12);
      v_minute := (v_seq * 17 + v_day * 11) % 60;
      v_created_at := (
        (v_day_date::text || ' ' || LPAD(v_hour::text, 2, '0') || ':' || LPAD(v_minute::text, 2, '0') || ':00')::timestamp
        AT TIME ZONE 'Asia/Jakarta'
      );

      v_roll := ((v_seq * 37 + v_day * 13) % 100) / 100.0;
      IF v_roll < 0.48 THEN
        v_payment_method := 'qris';
        v_order_type := CASE WHEN (v_seq % 3) <> 0 THEN 'dine_in' ELSE 'takeaway' END;
        v_order_source := CASE WHEN (v_seq % 2) = 0 THEN 'walk_in' ELSE 'qr_menu' END;
      ELSIF v_roll < 0.80 THEN
        v_payment_method := 'cash';
        v_order_type := CASE WHEN (v_seq % 5) <> 0 THEN 'dine_in' ELSE 'takeaway' END;
        v_order_source := 'walk_in';
      ELSE
        v_payment_method := 'ojol_platform';
        v_order_type := 'ojol';
        v_order_source := CASE (v_seq % 3)
          WHEN 0 THEN 'gofood'
          WHEN 1 THEN 'grabfood'
          ELSE 'shopeefood'
        END;
      END IF;

      IF v_day = 0 AND v_seq = v_order_count THEN
        v_order_status := 'queued';
        v_payment_status := CASE WHEN v_payment_method = 'cash' THEN 'unpaid' ELSE 'paid' END;
      ELSIF v_day = 0 AND v_seq = v_order_count - 1 THEN
        v_order_status := 'preparing';
        v_payment_status := 'paid';
      ELSE
        v_order_status := 'completed';
        v_payment_status := 'paid';
      END IF;

      v_table_number := CASE
        WHEN v_order_type = 'dine_in' THEN LPAD((1 + ((v_seq + v_day) % 12))::text, 2, '0')
        ELSE NULL
      END;
      v_cashier := p_cashiers[1 + ((v_seq + v_day) % array_length(p_cashiers, 1))];
      v_customer := v_customers[1 + ((v_seq * 3 + v_day) % array_length(v_customers, 1))];
      v_order_number := 'ORD-' || p_prefix || '-' || TO_CHAR(v_day_date, 'YYMMDD') || '-' || LPAD(v_seq::text, 3, '0');

      v_item_count := 1 + ((v_seq + v_day) % 3);
      v_subtotal := 0;

      FOR v_i IN 0..(v_item_count - 1) LOOP
        v_m_idx := 1 + ((v_seq * 2 + v_day + v_i * 3) % v_menu_count);
        v_qty := CASE WHEN ((v_seq + v_i) % 4) = 0 THEN 2 ELSE 1 END;
        v_unit_price := CASE
          WHEN v_order_type = 'ojol' AND p_menu_ojol_prices[v_m_idx] IS NOT NULL
            THEN p_menu_ojol_prices[v_m_idx]
          ELSE p_menu_prices[v_m_idx]
        END;
        v_subtotal := v_subtotal + (v_unit_price * v_qty);
      END LOOP;

      v_discount := CASE WHEN (v_seq % 7) = 0 AND v_subtotal >= 60000 THEN 5000 ELSE 0 END;
      v_tax := ROUND(GREATEST(0, v_subtotal - v_discount) * p_tax_percent / 100.0);
      v_service := CASE
        WHEN v_order_type = 'dine_in' THEN ROUND(GREATEST(0, v_subtotal - v_discount) * p_service_percent / 100.0)
        ELSE 0
      END;
      v_total := GREATEST(0, v_subtotal - v_discount) + v_tax + v_service;

      INSERT INTO public.orders (
        store_id, order_number, customer_name, table_number,
        order_type, order_source, payment_method, payment_status, order_status,
        subtotal, tax_amount, service_amount, discount_amount, total_amount,
        cashier_name, created_at
      ) VALUES (
        p_store_id, v_order_number, v_customer, v_table_number,
        v_order_type, v_order_source, v_payment_method, v_payment_status, v_order_status,
        v_subtotal, v_tax, v_service, v_discount, v_total,
        v_cashier, v_created_at
      )
      RETURNING id INTO v_order_id;

      FOR v_i IN 0..(v_item_count - 1) LOOP
        v_m_idx := 1 + ((v_seq * 2 + v_day + v_i * 3) % v_menu_count);
        v_qty := CASE WHEN ((v_seq + v_i) % 4) = 0 THEN 2 ELSE 1 END;
        v_unit_price := CASE
          WHEN v_order_type = 'ojol' AND p_menu_ojol_prices[v_m_idx] IS NOT NULL
            THEN p_menu_ojol_prices[v_m_idx]
          ELSE p_menu_prices[v_m_idx]
        END;
        v_line_sub := v_unit_price * v_qty;

        INSERT INTO public.order_items (
          order_id, menu_id, menu_name, qty, unit_price, selected_variants, subtotal
        ) VALUES (
          v_order_id, p_menu_ids[v_m_idx], p_menu_names[v_m_idx], v_qty, v_unit_price, '[]'::jsonb, v_line_sub
        );
      END LOOP;
    END LOOP;
  END LOOP;
END;
$$;

DO $$
DECLARE
  v_ent_owner_id uuid;

  -- Store IDs
  v_starter_id uuid;
  v_ent_id uuid;
  v_ent2_id uuid;
  v_ent3_id uuid;

  -- Category IDs
  v_cat1 uuid;
  v_cat2 uuid;
  v_cat3 uuid;
  v_cat4 uuid;

  -- Temp arrays for 30d orders
  v_menu_ids uuid[];
  v_menu_names text[];
  v_menu_prices numeric[];
  v_menu_ojol_prices numeric[];
BEGIN
  -- 0. Resolve owner_id akun Enterprise (mafiastore99@gmail.com)
  SELECT id INTO v_ent_owner_id
  FROM auth.users
  WHERE email = 'mafiastore99@gmail.com'
  LIMIT 1;

  IF v_ent_owner_id IS NULL THEN
    SELECT owner_id INTO v_ent_owner_id
    FROM public.stores
    WHERE slug = 'demo-enterprise'
    LIMIT 1;
  END IF;

  -- ============================================================================
  -- 1. Pertahankan 'kopi-senja' sepenuhnya (hanya pastikan metadata plan)
  -- ============================================================================
  UPDATE public.stores
  SET
    plan_tier = 'pro',
    subscription_status = 'active'
  WHERE slug = 'kopi-senja';

  -- ============================================================================
  -- 2. DEMO STARTER ('demo-starter' — Kedai Nusantara)
  -- ============================================================================
  SELECT id INTO v_starter_id FROM public.stores WHERE slug = 'demo-starter' LIMIT 1;
  IF v_starter_id IS NULL THEN
    INSERT INTO public.stores (
      name, slug, tagline, accent_color, order_mode, wa_number, show_wa,
      tax_percent, service_percent, is_open, daily_sales_target, cash_drawer_initial,
      staff_pin, staff_list, staff_pins, active_staff_name, plan_tier, max_outlets,
      subscription_status, expired_at, show_banner, banner_title, banner_subtitle
    ) VALUES (
      'Kedai Nusantara', 'demo-starter', 'Menu rumahan & kopi tubruk harga bersahabat',
      '#2563EB', 'hybrid', '6281234567891', true,
      0, 0, true, 1200000, 200000,
      '1234', '["Rina","Bagus"]'::jsonb, '{"Rina":"1234","Bagus":"2345"}'::jsonb, 'Rina', 'starter', 1,
      'trial', NOW() + interval '14 days', true, 'Paket Hemat Makan Siang', 'Pesan langsung dari meja atau ambil di kasir.'
    )
    RETURNING id INTO v_starter_id;
  ELSE
    UPDATE public.stores SET
      name = 'Kedai Nusantara',
      tagline = 'Menu rumahan & kopi tubruk harga bersahabat',
      accent_color = '#2563EB',
      order_mode = 'hybrid',
      tax_percent = 0,
      service_percent = 0,
      is_open = true,
      daily_sales_target = 1200000,
      cash_drawer_initial = 200000,
      staff_pin = '1234',
      staff_list = '["Rina","Bagus"]'::jsonb,
      staff_pins = '{"Rina":"1234","Bagus":"2345"}'::jsonb,
      active_staff_name = 'Rina',
      plan_tier = 'starter',
      max_outlets = 1,
      subscription_status = 'trial',
      expired_at = NOW() + interval '14 days'
    WHERE id = v_starter_id;
  END IF;

  DELETE FROM public.order_items WHERE order_id IN (SELECT id FROM public.orders WHERE store_id = v_starter_id);
  DELETE FROM public.orders WHERE store_id = v_starter_id;
  DELETE FROM public.menu_recipes WHERE menu_id IN (SELECT id FROM public.menus WHERE store_id = v_starter_id);
  DELETE FROM public.vouchers WHERE store_id = v_starter_id;
  DELETE FROM public.menus WHERE store_id = v_starter_id;
  DELETE FROM public.ingredients WHERE store_id = v_starter_id;
  DELETE FROM public.categories WHERE store_id = v_starter_id;

  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_starter_id, 'Makanan Utama', 1) RETURNING id INTO v_cat1;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_starter_id, 'Minuman', 2) RETURNING id INTO v_cat2;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_starter_id, 'Camilan', 3) RETURNING id INTO v_cat3;

  INSERT INTO public.menus (store_id, category_id, name, description, price, ojol_price, badge, is_available, stock_mode, stock_qty, min_stock) VALUES
    (v_starter_id, v_cat1, 'Nasi Goreng Kampung', 'Nasi goreng bumbu terasi rumahan dengan telur mata sapi & kerupuk.', 22000, 26000, 'BESTSELLER', true, 'none', 0, 5),
    (v_starter_id, v_cat1, 'Mie Goreng Spesial', 'Mie goreng manis pedas dengan ayam suwir, bakso, dan sawi hijau.', 18000, 22000, 'BARU', true, 'none', 0, 5),
    (v_starter_id, v_cat1, 'Ayam Geprek Sambal Matah', 'Ayam goreng tepung renyah dengan sambal matah segar & nasi hangat.', 24000, 28000, 'BESTSELLER', true, 'none', 0, 5),
    (v_starter_id, v_cat1, 'Nasi Ayam Teriyaki', 'Potongan ayam tumis saus teriyaki gurih manis dengan wijen.', 25000, 29000, NULL, true, 'none', 0, 5),
    (v_starter_id, v_cat2, 'Kopi Tubruk Nusantara', 'Kopi hitam klasik seduhan panas dengan gula terpisah.', 12000, 15000, 'BESTSELLER', true, 'none', 0, 5),
    (v_starter_id, v_cat2, 'Es Teh Manis Jumbo', 'Teh melati segar dingin ukuran gelas jumbo.', 8000, 10000, NULL, true, 'none', 0, 5),
    (v_starter_id, v_cat2, 'Es Jeruk Peras Segar', 'Perasan jeruk manis asli dengan es batu kristal.', 10000, 13000, NULL, true, 'none', 0, 5),
    (v_starter_id, v_cat3, 'Pisang Goreng Keju', 'Pisang kepok goreng krispi taburan keju parut & susu kental manis.', 15000, 18000, 'PROMO', true, 'none', 0, 5),
    (v_starter_id, v_cat3, 'Tahu Crispy Lada Garam', 'Tahu goreng garing tumis cabai, bawang putih, dan daun bawang.', 14000, 17000, NULL, true, 'none', 0, 5);

  INSERT INTO public.ingredients (store_id, name, unit, stock_qty, min_stock) VALUES
    (v_starter_id, 'Beras Putih', 'gr', 25000, 5000),
    (v_starter_id, 'Dada Ayam Fillet', 'gr', 12000, 2500),
    (v_starter_id, 'Mie Telor', 'porsi', 80, 15),
    (v_starter_id, 'Biji Kopi Nusantara', 'gr', 3000, 500),
    (v_starter_id, 'Daun Teh Melati', 'gr', 2000, 400);

  INSERT INTO public.menu_recipes (menu_id, ingredient_id, qty_needed)
  SELECT m.id, i.id, r.qty
  FROM (VALUES
    ('Nasi Goreng Kampung', 'Beras Putih', 200),
    ('Mie Goreng Spesial', 'Mie Telor', 1),
    ('Ayam Geprek Sambal Matah', 'Beras Putih', 200),
    ('Ayam Geprek Sambal Matah', 'Dada Ayam Fillet', 140),
    ('Nasi Ayam Teriyaki', 'Beras Putih', 200),
    ('Nasi Ayam Teriyaki', 'Dada Ayam Fillet', 130),
    ('Kopi Tubruk Nusantara', 'Biji Kopi Nusantara', 15),
    ('Es Teh Manis Jumbo', 'Daun Teh Melati', 8)
  ) AS r(menu_name, ing_name, qty)
  JOIN public.menus m ON m.store_id = v_starter_id AND m.name = r.menu_name
  JOIN public.ingredients i ON i.store_id = v_starter_id AND i.name = r.ing_name;

  INSERT INTO public.vouchers (store_id, code, discount_type, discount_value, min_order, is_active, show_in_customer_bar)
  VALUES (v_starter_id, 'HEMAT10', 'percent', 10, 40000, true, true);

  SELECT
    array_agg(id ORDER BY name),
    array_agg(name ORDER BY name),
    array_agg(price ORDER BY name),
    array_agg(ojol_price ORDER BY name)
  INTO v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  FROM public.menus WHERE store_id = v_starter_id;

  PERFORM pg_temp.seed_demo_orders_30d(
    v_starter_id, 'STRT', 0, 0, ARRAY['Rina', 'Bagus'],
    v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  );

  -- ============================================================================
  -- 3. DEMO ENTERPRISE UTAMA ('demo-enterprise' — Senja Group Food Court)
  -- ============================================================================
  SELECT id INTO v_ent_id FROM public.stores WHERE slug = 'demo-enterprise' LIMIT 1;
  IF v_ent_id IS NULL THEN
    INSERT INTO public.stores (
      owner_id, name, slug, tagline, accent_color, order_mode, wa_number, show_wa,
      tax_percent, service_percent, is_open, daily_sales_target, cash_drawer_initial,
      staff_pin, staff_list, staff_pins, active_staff_name, plan_tier, max_outlets,
      subscription_status, expired_at, show_banner, banner_title, banner_subtitle
    ) VALUES (
      v_ent_owner_id, 'Senja Group Food Court', 'demo-enterprise', 'Multi-tenant & cabang F&B terintegrasi',
      '#0F766E', 'hybrid', '6281234567892', true,
      10, 5, true, 5000000, 1000000,
      '1234', '["Andi","Dewi","Raka","Siti"]'::jsonb, '{"Andi":"1234","Dewi":"2345","Raka":"3456","Siti":"4567"}'::jsonb, 'Andi', 'enterprise', 5,
      'active', NOW() + interval '365 days', true, 'Promo Multi-Tenant Hemat 15%', 'Berlaku untuk pesanan Dine-in & Take Away di seluruh tenant.'
    )
    RETURNING id INTO v_ent_id;
  ELSE
    UPDATE public.stores SET
      owner_id = COALESCE(owner_id, v_ent_owner_id),
      name = 'Senja Group Food Court',
      tagline = 'Multi-tenant & cabang F&B terintegrasi',
      accent_color = '#0F766E',
      order_mode = 'hybrid',
      tax_percent = 10,
      service_percent = 5,
      is_open = true,
      daily_sales_target = 5000000,
      cash_drawer_initial = 1000000,
      staff_pin = '1234',
      staff_list = '["Andi","Dewi","Raka","Siti"]'::jsonb,
      staff_pins = '{"Andi":"1234","Dewi":"2345","Raka":"3456","Siti":"4567"}'::jsonb,
      active_staff_name = 'Andi',
      plan_tier = 'enterprise',
      max_outlets = 5,
      subscription_status = 'active',
      expired_at = NOW() + interval '365 days'
    WHERE id = v_ent_id;
  END IF;

  DELETE FROM public.order_items WHERE order_id IN (SELECT id FROM public.orders WHERE store_id = v_ent_id);
  DELETE FROM public.orders WHERE store_id = v_ent_id;
  DELETE FROM public.menu_recipes WHERE menu_id IN (SELECT id FROM public.menus WHERE store_id = v_ent_id);
  DELETE FROM public.vouchers WHERE store_id = v_ent_id;
  DELETE FROM public.menus WHERE store_id = v_ent_id;
  DELETE FROM public.ingredients WHERE store_id = v_ent_id;
  DELETE FROM public.categories WHERE store_id = v_ent_id;

  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent_id, 'Rice Bowl', 1) RETURNING id INTO v_cat1;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent_id, 'Signature Grill', 2) RETURNING id INTO v_cat2;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent_id, 'Beverages', 3) RETURNING id INTO v_cat3;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent_id, 'Dessert', 4) RETURNING id INTO v_cat4;

  INSERT INTO public.menus (store_id, category_id, name, description, price, ojol_price, badge, is_available, stock_mode, stock_qty, min_stock) VALUES
    (v_ent_id, v_cat1, 'Beef Yakiniku Bowl', 'Irisan daging sapi panggang saus yakiniku dengan nasi Jepang hangat.', 45000, 52000, 'BESTSELLER', true, 'direct', 30, 5),
    (v_ent_id, v_cat1, 'Chicken Katsu Curry', 'Fillet ayam katsu krispi dengan saus kari Jepang kental & acar.', 42000, 48000, NULL, true, 'direct', 28, 5),
    (v_ent_id, v_cat1, 'Salmon Mentai Rice', 'Nasi pulen topping salmon panggang dengan saus mentai creamy torch.', 58000, 66000, 'BESTSELLER', true, 'direct', 18, 4),
    (v_ent_id, v_cat2, 'Wagyu Steak Donburi', 'Potongan steak wagyu medium rare dengan saus garlic butter.', 75000, 85000, 'PROMO', true, 'direct', 15, 3),
    (v_ent_id, v_cat2, 'Grilled Chicken Teriyaki', 'Paha ayam panggang arang dengan glaze teriyaki & salad wijen.', 46000, 53000, NULL, true, 'direct', 24, 5),
    (v_ent_id, v_cat3, 'Signature Matcha Oat', 'Matcha Uji ceremonial dengan oat milk creamy.', 32000, 38000, 'PROMO', true, 'direct', 35, 5),
    (v_ent_id, v_cat3, 'Aren Latte Premium', 'Espresso double shot house blend dengan gula aren organik.', 28000, 34000, 'BESTSELLER', true, 'direct', 40, 8),
    (v_ent_id, v_cat3, 'Yuzu Sparkling Tea', 'Teh hijau dingin berpadu sirup yuzu segar dan soda.', 26000, 31000, 'BARU', true, 'direct', 30, 5),
    (v_ent_id, v_cat4, 'Hokkaido Basque Cheesecake', 'Cheesecake panggang lembut dengan karamelisasi khas.', 38000, 44000, NULL, true, 'direct', 14, 3),
    (v_ent_id, v_cat4, 'Choco Lava Cake', 'Kue cokelat hangat dengan lelehan dark chocolate di tengah.', 35000, 40000, NULL, true, 'direct', 16, 4);

  INSERT INTO public.ingredients (store_id, name, unit, stock_qty, min_stock) VALUES
    (v_ent_id, 'Daging Sapi Slice', 'gr', 18000, 3000),
    (v_ent_id, 'Beras Jepang', 'gr', 35000, 7000),
    (v_ent_id, 'Fillet Ayam Crispy', 'gr', 15000, 3000),
    (v_ent_id, 'Bubuk Matcha Uji', 'gr', 1800, 300),
    (v_ent_id, 'Oat Milk', 'ml', 18000, 3000),
    (v_ent_id, 'Espresso Roast', 'gr', 5000, 1000);

  INSERT INTO public.menu_recipes (menu_id, ingredient_id, qty_needed)
  SELECT m.id, i.id, r.qty
  FROM (VALUES
    ('Beef Yakiniku Bowl', 'Daging Sapi Slice', 130),
    ('Beef Yakiniku Bowl', 'Beras Jepang', 200),
    ('Chicken Katsu Curry', 'Fillet Ayam Crispy', 150),
    ('Chicken Katsu Curry', 'Beras Jepang', 200),
    ('Salmon Mentai Rice', 'Beras Jepang', 200),
    ('Signature Matcha Oat', 'Bubuk Matcha Uji', 12),
    ('Signature Matcha Oat', 'Oat Milk', 180),
    ('Aren Latte Premium', 'Espresso Roast', 18)
  ) AS r(menu_name, ing_name, qty)
  JOIN public.menus m ON m.store_id = v_ent_id AND m.name = r.menu_name
  JOIN public.ingredients i ON i.store_id = v_ent_id AND i.name = r.ing_name;

  INSERT INTO public.vouchers (store_id, code, discount_type, discount_value, min_order, is_active, show_in_customer_bar) VALUES
    (v_ent_id, 'GROUP15', 'percent', 15, 50000, true, true),
    (v_ent_id, 'FREEDRINK', 'fixed', 15000, 100000, true, true);

  SELECT
    array_agg(id ORDER BY name),
    array_agg(name ORDER BY name),
    array_agg(price ORDER BY name),
    array_agg(ojol_price ORDER BY name)
  INTO v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  FROM public.menus WHERE store_id = v_ent_id;

  PERFORM pg_temp.seed_demo_orders_30d(
    v_ent_id, 'ENT1', 10, 5, ARRAY['Andi', 'Dewi', 'Raka', 'Siti'],
    v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  );

  -- ============================================================================
  -- 4. CABANG 2 ENTERPRISE ('demo-enterprise-2' — Senja Express Kemang)
  -- ============================================================================
  SELECT id INTO v_ent2_id FROM public.stores WHERE slug = 'demo-enterprise-2' LIMIT 1;
  IF v_ent2_id IS NULL THEN
    INSERT INTO public.stores (
      owner_id, name, slug, tagline, accent_color, order_mode, wa_number, show_wa,
      tax_percent, service_percent, is_open, daily_sales_target, cash_drawer_initial,
      staff_pin, staff_list, staff_pins, active_staff_name, plan_tier, max_outlets,
      subscription_status, expired_at, show_banner, banner_title, banner_subtitle
    ) VALUES (
      v_ent_owner_id, 'Senja Express Kemang', 'demo-enterprise-2', 'Cabang Kemang — Grab & Go Express F&B',
      '#0F766E', 'hybrid', '6281234567893', true,
      10, 0, true, 3000000, 600000,
      '1234', '["Fajar","Lina"]'::jsonb, '{"Fajar":"1234","Lina":"2345"}'::jsonb, 'Fajar', 'enterprise', 5,
      'active', NOW() + interval '365 days', true, 'Express Lunch Kemang', 'Siap saji dalam 10 menit untuk dine-in & takeaway.'
    )
    RETURNING id INTO v_ent2_id;
  ELSE
    UPDATE public.stores SET
      owner_id = COALESCE(owner_id, v_ent_owner_id),
      name = 'Senja Express Kemang',
      tagline = 'Cabang Kemang — Grab & Go Express F&B',
      accent_color = '#0F766E',
      order_mode = 'hybrid',
      tax_percent = 10,
      service_percent = 0,
      is_open = true,
      daily_sales_target = 3000000,
      cash_drawer_initial = 600000,
      staff_pin = '1234',
      staff_list = '["Fajar","Lina"]'::jsonb,
      staff_pins = '{"Fajar":"1234","Lina":"2345"}'::jsonb,
      active_staff_name = 'Fajar',
      plan_tier = 'enterprise',
      max_outlets = 5,
      subscription_status = 'active',
      expired_at = NOW() + interval '365 days'
    WHERE id = v_ent2_id;
  END IF;

  DELETE FROM public.order_items WHERE order_id IN (SELECT id FROM public.orders WHERE store_id = v_ent2_id);
  DELETE FROM public.orders WHERE store_id = v_ent2_id;
  DELETE FROM public.menu_recipes WHERE menu_id IN (SELECT id FROM public.menus WHERE store_id = v_ent2_id);
  DELETE FROM public.vouchers WHERE store_id = v_ent2_id;
  DELETE FROM public.menus WHERE store_id = v_ent2_id;
  DELETE FROM public.ingredients WHERE store_id = v_ent2_id;
  DELETE FROM public.categories WHERE store_id = v_ent2_id;

  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent2_id, 'Express Bowl', 1) RETURNING id INTO v_cat1;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent2_id, 'Coffee & Tea', 2) RETURNING id INTO v_cat2;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent2_id, 'Snack', 3) RETURNING id INTO v_cat3;

  INSERT INTO public.menus (store_id, category_id, name, description, price, ojol_price, badge, is_available, stock_mode, stock_qty, min_stock) VALUES
    (v_ent2_id, v_cat1, 'Chicken Karaage Bowl', 'Ayam karaage renyah ala Jepang dengan mayo nanban & nasi pulen.', 36000, 42000, 'BESTSELLER', true, 'direct', 32, 6),
    (v_ent2_id, v_cat1, 'Beef Bulgogi Express', 'Tumisan daging sapi bulgogi manis gurih & kimchi segar.', 44000, 50000, NULL, true, 'direct', 24, 5),
    (v_ent2_id, v_cat1, 'Tuna Mayo Onigiri Set', 'Dua onigiri isi tuna mayo & telur rebus marinasi.', 29000, 34000, 'BARU', true, 'direct', 25, 5),
    (v_ent2_id, v_cat2, 'Kemang Iced Latte', 'Kopi susu creamy signature cabang Kemang.', 26000, 31000, 'BESTSELLER', true, 'direct', 45, 8),
    (v_ent2_id, v_cat2, 'Brown Sugar Boba Milk', 'Susu segar dengan brown sugar caramel & boba kenyal.', 28000, 33000, 'PROMO', true, 'direct', 30, 6),
    (v_ent2_id, v_cat2, 'Cold Brew Citrus', 'Cold brew 16 jam dengan irisan jeruk sunkist segar.', 27000, 32000, NULL, true, 'direct', 22, 4),
    (v_ent2_id, v_cat3, 'Gyoza Panggang (5 pcs)', 'Pangsit isi ayam cincang & sayuran panggang renyah.', 25000, 29000, NULL, true, 'direct', 26, 5),
    (v_ent2_id, v_cat3, 'French Fries Truffle', 'Kentang goreng renyah dengan minyak truffle & parmesan.', 24000, 28000, NULL, true, 'direct', 30, 5);

  INSERT INTO public.ingredients (store_id, name, unit, stock_qty, min_stock) VALUES
    (v_ent2_id, 'Beras Pulen', 'gr', 24000, 5000),
    (v_ent2_id, 'Paha Ayam Fillet', 'gr', 14000, 3000),
    (v_ent2_id, 'Daging Sapi Bulgogi', 'gr', 12000, 2500),
    (v_ent2_id, 'Biji Kopi Arabika', 'gr', 4000, 800),
    (v_ent2_id, 'Susu UHT Full Cream', 'ml', 20000, 4000);

  INSERT INTO public.menu_recipes (menu_id, ingredient_id, qty_needed)
  SELECT m.id, i.id, r.qty
  FROM (VALUES
    ('Chicken Karaage Bowl', 'Paha Ayam Fillet', 140),
    ('Chicken Karaage Bowl', 'Beras Pulen', 190),
    ('Beef Bulgogi Express', 'Daging Sapi Bulgogi', 125),
    ('Beef Bulgogi Express', 'Beras Pulen', 190),
    ('Kemang Iced Latte', 'Biji Kopi Arabika', 18),
    ('Kemang Iced Latte', 'Susu UHT Full Cream', 150),
    ('Brown Sugar Boba Milk', 'Susu UHT Full Cream', 180),
    ('Cold Brew Citrus', 'Biji Kopi Arabika', 20)
  ) AS r(menu_name, ing_name, qty)
  JOIN public.menus m ON m.store_id = v_ent2_id AND m.name = r.menu_name
  JOIN public.ingredients i ON i.store_id = v_ent2_id AND i.name = r.ing_name;

  INSERT INTO public.vouchers (store_id, code, discount_type, discount_value, min_order, is_active, show_in_customer_bar)
  VALUES (v_ent2_id, 'KEMANG10', 'percent', 10, 45000, true, true);

  SELECT
    array_agg(id ORDER BY name),
    array_agg(name ORDER BY name),
    array_agg(price ORDER BY name),
    array_agg(ojol_price ORDER BY name)
  INTO v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  FROM public.menus WHERE store_id = v_ent2_id;

  PERFORM pg_temp.seed_demo_orders_30d(
    v_ent2_id, 'ENT2', 10, 0, ARRAY['Fajar', 'Lina'],
    v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  );

  -- ============================================================================
  -- 5. CABANG 3 ENTERPRISE ('demo-enterprise-3' — Senja Bistro Bandung)
  -- ============================================================================
  SELECT id INTO v_ent3_id FROM public.stores WHERE slug = 'demo-enterprise-3' LIMIT 1;
  IF v_ent3_id IS NULL THEN
    INSERT INTO public.stores (
      owner_id, name, slug, tagline, accent_color, order_mode, wa_number, show_wa,
      tax_percent, service_percent, is_open, daily_sales_target, cash_drawer_initial,
      staff_pin, staff_list, staff_pins, active_staff_name, plan_tier, max_outlets,
      subscription_status, expired_at, show_banner, banner_title, banner_subtitle
    ) VALUES (
      v_ent_owner_id, 'Senja Bistro Bandung', 'demo-enterprise-3', 'Cabang Bandung — Bistro & Artisan Coffee',
      '#0F766E', 'hybrid', '6281234567894', true,
      10, 5, true, 3500000, 750000,
      '1234', '["Yoga","Maya"]'::jsonb, '{"Yoga":"1234","Maya":"2345"}'::jsonb, 'Yoga', 'enterprise', 5,
      'active', NOW() + interval '365 days', true, 'Weekend Bistro Bandung', 'Nikmati sajian bistro hangat & kopi artisan.'
    )
    RETURNING id INTO v_ent3_id;
  ELSE
    UPDATE public.stores SET
      owner_id = COALESCE(owner_id, v_ent_owner_id),
      name = 'Senja Bistro Bandung',
      tagline = 'Cabang Bandung — Bistro & Artisan Coffee',
      accent_color = '#0F766E',
      order_mode = 'hybrid',
      tax_percent = 10,
      service_percent = 5,
      is_open = true,
      daily_sales_target = 3500000,
      cash_drawer_initial = 750000,
      staff_pin = '1234',
      staff_list = '["Yoga","Maya"]'::jsonb,
      staff_pins = '{"Yoga":"1234","Maya":"2345"}'::jsonb,
      active_staff_name = 'Yoga',
      plan_tier = 'enterprise',
      max_outlets = 5,
      subscription_status = 'active',
      expired_at = NOW() + interval '365 days'
    WHERE id = v_ent3_id;
  END IF;

  DELETE FROM public.order_items WHERE order_id IN (SELECT id FROM public.orders WHERE store_id = v_ent3_id);
  DELETE FROM public.orders WHERE store_id = v_ent3_id;
  DELETE FROM public.menu_recipes WHERE menu_id IN (SELECT id FROM public.menus WHERE store_id = v_ent3_id);
  DELETE FROM public.vouchers WHERE store_id = v_ent3_id;
  DELETE FROM public.menus WHERE store_id = v_ent3_id;
  DELETE FROM public.ingredients WHERE store_id = v_ent3_id;
  DELETE FROM public.categories WHERE store_id = v_ent3_id;

  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent3_id, 'Bistro Mains', 1) RETURNING id INTO v_cat1;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent3_id, 'Pasta & Grill', 2) RETURNING id INTO v_cat2;
  INSERT INTO public.categories (store_id, name, sort_order) VALUES (v_ent3_id, 'Artisan Drinks', 3) RETURNING id INTO v_cat3;

  INSERT INTO public.menus (store_id, category_id, name, description, price, ojol_price, badge, is_available, stock_mode, stock_qty, min_stock) VALUES
    (v_ent3_id, v_cat1, 'Nasi Timbel Komplit', 'Nasi bungkus daun pisang dengan empal daging, tahu, tempe, dan sambal terasi.', 48000, 55000, 'BESTSELLER', true, 'direct', 22, 4),
    (v_ent3_id, v_cat1, 'Iga Bakar Madu Bandung', 'Iga sapi empuk bakar madu rempah dengan kuah kaldu gurih.', 78000, 88000, 'BESTSELLER', true, 'direct', 15, 3),
    (v_ent3_id, v_cat2, 'Truffle Mushroom Pasta', 'Spaghetti saus krim jamur champignon dengan aroma truffle.', 54000, 62000, 'PROMO', true, 'direct', 20, 4),
    (v_ent3_id, v_cat2, 'Aglio Olio Smoked Beef', 'Spaghetti tumis bawang putih, cabai kering, dan smoked beef.', 49000, 56000, NULL, true, 'direct', 24, 5),
    (v_ent3_id, v_cat3, 'Bandung Rose Latte', 'Espresso lembut berpadu susu Lembang dan sirup mawar wangi.', 32000, 37000, 'BARU', true, 'direct', 35, 6),
    (v_ent3_id, v_cat3, 'Bandrek Latte Hangat', 'Racikan jahe merah, gula aren, dan susu hangat khas Priangan.', 28000, 33000, NULL, true, 'direct', 30, 5),
    (v_ent3_id, v_cat3, 'Strawberry Mojito Mocktail', 'Kesegaran stroberi Ciwidey, daun mint, dan soda.', 30000, 35000, NULL, true, 'direct', 28, 5),
    (v_ent3_id, v_cat1, 'Cireng Bumbu Rujak', 'Cireng renyah khas Bandung dengan cocolan bumbu rujak pedas manis.', 22000, 26000, NULL, true, 'direct', 40, 8);

  INSERT INTO public.ingredients (store_id, name, unit, stock_qty, min_stock) VALUES
    (v_ent3_id, 'Iga Sapi Pilihan', 'gr', 15000, 3000),
    (v_ent3_id, 'Pasta Spaghetti', 'gr', 10000, 2000),
    (v_ent3_id, 'Beras Sunda', 'gr', 20000, 4000),
    (v_ent3_id, 'Espresso House Blend', 'gr', 4500, 900),
    (v_ent3_id, 'Susu Segar Lembang', 'ml', 18000, 3500);

  INSERT INTO public.menu_recipes (menu_id, ingredient_id, qty_needed)
  SELECT m.id, i.id, r.qty
  FROM (VALUES
    ('Nasi Timbel Komplit', 'Beras Sunda', 200),
    ('Iga Bakar Madu Bandung', 'Iga Sapi Pilihan', 250),
    ('Truffle Mushroom Pasta', 'Pasta Spaghetti', 140),
    ('Aglio Olio Smoked Beef', 'Pasta Spaghetti', 140),
    ('Bandung Rose Latte', 'Espresso House Blend', 18),
    ('Bandung Rose Latte', 'Susu Segar Lembang', 160)
  ) AS r(menu_name, ing_name, qty)
  JOIN public.menus m ON m.store_id = v_ent3_id AND m.name = r.menu_name
  JOIN public.ingredients i ON i.store_id = v_ent3_id AND i.name = r.ing_name;

  INSERT INTO public.vouchers (store_id, code, discount_type, discount_value, min_order, is_active, show_in_customer_bar)
  VALUES (v_ent3_id, 'BANDUNG15', 'percent', 15, 60000, true, true);

  SELECT
    array_agg(id ORDER BY name),
    array_agg(name ORDER BY name),
    array_agg(price ORDER BY name),
    array_agg(ojol_price ORDER BY name)
  INTO v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  FROM public.menus WHERE store_id = v_ent3_id;

  PERFORM pg_temp.seed_demo_orders_30d(
    v_ent3_id, 'ENT3', 10, 5, ARRAY['Yoga', 'Maya'],
    v_menu_ids, v_menu_names, v_menu_prices, v_menu_ojol_prices
  );
END $$;
