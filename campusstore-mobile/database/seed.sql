-- CampusStore seed data (A7). Run after schema.sql.
-- Safe to run again: existing categories and products are skipped, not duplicated.
-- Photos are hot-linked from Unsplash and may change or disappear.

insert into public.category (name, image) values
  ('Stationery', 'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?w=300'),
  ('Snacks', 'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300'),
  ('Study Gear', 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300'),
  ('Bottles', 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=300'),
  ('Room Essentials', 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=300'),
  ('Campus Wear', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=300')
on conflict (name) do nothing;

-- Category ids are looked up by name because generated ids are not guaranteed to start at 1.
insert into public.products (category_id, name, quantity, price, image)
select c.id, v.name, v.quantity, v.price, v.image
from (values
  ('Stationery', 'Ruled Notebook', '200 pages', 50.00, 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=400'),
  ('Stationery', 'Smooth Gel Pen', '1 piece', 30.00, 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=400'),
  ('Stationery', 'Metal Ball Pen', '1 piece', 25.00, 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?w=400'),
  ('Stationery', 'Colour Pencil Set', '12 pencils', 80.00, 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=400'),
  ('Stationery', 'Craft Tape and Scissors Kit', '1 kit', 145.00, 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=400'),
  ('Snacks', 'Masala Rice Crisps', '60 g', 20.00, 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400'),
  ('Snacks', 'Choc-Chip Cookies', '6 pieces', 60.00, 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400'),
  ('Snacks', 'Dark Chocolate Chunks', '100 g', 95.00, 'https://images.unsplash.com/photo-1511381939415-e44015466834?w=400'),
  ('Snacks', 'Vanilla Cupcake', '1 piece', 45.00, 'https://images.unsplash.com/photo-1576618148400-f54bed99fcfd?w=400'),
  ('Study Gear', 'Over-Ear Headphones', '1 pair', 1299.00, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400'),
  ('Study Gear', 'Desk Calculator', '1 unit', 349.00, 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=400'),
  ('Study Gear', 'Laptop Backpack', '22 L', 1499.00, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400'),
  ('Study Gear', 'Wireless Mouse', '1 unit', 449.00, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400'),
  ('Study Gear', 'Compact Keyboard', '75% layout', 1899.00, 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400'),
  ('Bottles', 'Matte Steel Bottle', '750 ml', 599.00, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400'),
  ('Bottles', 'Wood-Grain Flask', '500 ml', 749.00, 'https://images.unsplash.com/photo-1589365278144-c9e705f843ba?w=400'),
  ('Bottles', 'Gym Shaker', '600 ml', 299.00, 'https://images.unsplash.com/photo-1610824352934-c10d87b700cc?w=400'),
  ('Room Essentials', 'Study Desk Lamp', '1 unit', 899.00, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400'),
  ('Room Essentials', 'Soft Hostel Pillow', '40 x 60 cm', 399.00, 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=400'),
  ('Room Essentials', 'Silent Wall Clock', '30 cm', 449.00, 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400'),
  ('Room Essentials', 'Desk Succulent', '1 pot', 149.00, 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=400'),
  ('Campus Wear', 'Grey Campus Hoodie', 'Size M', 999.00, 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400'),
  ('Campus Wear', 'Plain White Tee', 'Size M', 349.00, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400'),
  ('Campus Wear', 'Trucker Cap', 'Free size', 249.00, 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=400'),
  ('Campus Wear', 'Everyday Tote', '10 L', 199.00, 'https://images.unsplash.com/photo-1544816155-12df9643f363?w=400')
) as v (category_name, name, quantity, price, image)
join public.category as c on c.name = v.category_name
where not exists (
  select 1 from public.products as p
  where p.category_id = c.id and p.name = v.name
);

-- Expected: 6 categories and 25 products (5, 4, 5, 3, 4, 4).
select c.name, count(p.id) as products
from public.category as c
left join public.products as p on p.category_id = c.id
group by c.id, c.name
order by c.id;
