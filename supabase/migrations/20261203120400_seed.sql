-- Starting categories and products. Skips rows that already exist.

insert into public.categories (id, slug, name, blurb, image_key, sort_order)
values
  ('11111111-1111-4111-8111-111111111001', 'ladies-suits', 'Ladies Suits', 'Daily wear, party wear, and salwar / Punjabi suits.', 'suits', 1),
  ('11111111-1111-4111-8111-111111111002', 'sarees', 'Sarees', 'Everyday and party wear sarees.', 'sarees', 2),
  ('11111111-1111-4111-8111-111111111003', 'lehengas', 'Lehengas', 'Lehengas for festive and special occasions.', 'lehengas', 3),
  ('11111111-1111-4111-8111-111111111004', 'kids-wear', 'Kids Wear', 'Ethnic and daily wear for boys and girls.', 'kids', 4),
  ('11111111-1111-4111-8111-111111111005', 'mens-wear', 'Men''s Wear', 'Ethnic and casual wear for men.', 'mens', 5),
  ('11111111-1111-4111-8111-111111111006', 'footwear', 'Footwear', 'Ladies and men''s footwear.', 'footwear', 6),
  ('11111111-1111-4111-8111-111111111007', 'bangles', 'Bangles', 'Fancy bangles and sets to match an outfit.', 'bangles', 7)
on conflict (id) do nothing;

insert into public.products (id, category_id, slug, name, blurb, sizes, image_key, featured, sort_order)
values
  ('22222222-2222-4222-8222-222222222001', '11111111-1111-4111-8111-111111111001', 'daily-suits', 'Daily Wear Ladies Suits', 'Everyday ladies suits. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['S','M','L','XL','XXL','To confirm'], 'daily-suits', true, 1),
  ('22222222-2222-4222-8222-222222222002', '11111111-1111-4111-8111-111111111001', 'party-suits', 'Party Wear Ladies Suits', 'Suits for gatherings and festive days. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['S','M','L','XL','XXL','To confirm'], 'party-suits', true, 2),
  ('22222222-2222-4222-8222-222222222003', '11111111-1111-4111-8111-111111111001', 'punjabi-suits', 'Salwar / Punjabi Suits', 'Salwar and Punjabi-style suits from the ladies ethnic range. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['S','M','L','XL','XXL','To confirm'], 'punjabi-suits', false, 3),
  ('22222222-2222-4222-8222-222222222004', '11111111-1111-4111-8111-111111111002', 'everyday-sarees', 'Everyday Sarees', 'Sarees for daily wear. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['Free size','To confirm'], 'everyday-sarees', false, 4),
  ('22222222-2222-4222-8222-222222222005', '11111111-1111-4111-8111-111111111002', 'party-sarees', 'Party Wear Sarees', 'Sarees for occasions and evenings. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['Free size','To confirm'], 'party-sarees', true, 5),
  ('22222222-2222-4222-8222-222222222006', '11111111-1111-4111-8111-111111111003', 'lehengas', 'Lehengas', 'Lehengas for festive and special occasions. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['S','M','L','XL','XXL','To confirm'], 'lehengas', true, 6),
  ('22222222-2222-4222-8222-222222222007', '11111111-1111-4111-8111-111111111004', 'kids-ethnic', 'Kids Ethnic Wear', 'Ethnic wear for boys and girls. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['1–2 yrs','3–4 yrs','5–6 yrs','7–8 yrs','9–10 yrs','To confirm'], 'kids-ethnic', true, 7),
  ('22222222-2222-4222-8222-222222222008', '11111111-1111-4111-8111-111111111004', 'kids-daily', 'Kids Daily Wear', 'Everyday clothes for children. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['1–2 yrs','3–4 yrs','5–6 yrs','7–8 yrs','9–10 yrs','To confirm'], 'kids-daily', false, 8),
  ('22222222-2222-4222-8222-222222222009', '11111111-1111-4111-8111-111111111005', 'mens-ethnic', 'Men''s Ethnic Wear', 'Men''s ethnic wear from the current store range. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['S','M','L','XL','XXL','To confirm'], 'mens-ethnic', true, 9),
  ('22222222-2222-4222-8222-222222222010', '11111111-1111-4111-8111-111111111005', 'mens-casual', 'Men''s Casual Wear', 'Casual shirts and everyday men''s wear. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['S','M','L','XL','XXL','To confirm'], 'mens-casual', false, 10),
  ('22222222-2222-4222-8222-222222222011', '11111111-1111-4111-8111-111111111006', 'ladies-footwear', 'Ladies Footwear', 'Ladies footwear. Sizes and styles vary — please confirm on WhatsApp. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['UK 3','UK 4','UK 5','UK 6','UK 7','UK 8','To confirm'], 'ladies-footwear', false, 11),
  ('22222222-2222-4222-8222-222222222012', '11111111-1111-4111-8111-111111111006', 'mens-footwear', 'Men''s Footwear', 'Men''s footwear. Sizes and styles vary — please confirm on WhatsApp. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['UK 6','UK 7','UK 8','UK 9','UK 10','UK 11','To confirm'], 'mens-footwear', false, 12),
  ('22222222-2222-4222-8222-222222222013', '11111111-1111-4111-8111-111111111007', 'fancy-bangles', 'Fancy Bangles', 'Fancy bangles and chudiyan. Share a size or a colour you want to match. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['2.4','2.6','2.8','2.10','To confirm'], 'fancy-bangles', false, 13),
  ('22222222-2222-4222-8222-222222222014', '11111111-1111-4111-8111-111111111007', 'matching-bangles', 'Bangles to Match Your Outfit', 'Ask us to match bangles to a suit, saree or lehenga. Designs in the store change often. Ask on WhatsApp for the current range, size and price.', array['2.4','2.6','2.8','2.10','To confirm'], 'matching-bangles', false, 14)
on conflict (id) do nothing;
