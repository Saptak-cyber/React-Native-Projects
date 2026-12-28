-- Everyday catalogue questions (A7). Results are recorded in docs/TESTING.md.

-- 1. All categories and all products.
select id, name from public.category order by id;
select id, name, quantity, price from public.products order by id;

-- 2. Products in one category.
select name, price
from public.products
where category_id = (select id from public.category where name = 'Bottles')
order by name;

-- 3. Case-insensitive partial name search.
select name, price from public.products where name ilike '%PEN%' order by name;

-- 4. Products under ₹100, cheapest first.
select name, price from public.products where price < 100 order by price, name;

-- 5. Products with their category name.
select p.name as product, c.name as category
from public.products as p
join public.category as c on c.id = p.category_id
order by c.name, p.name;

-- 6. Products per category. LEFT JOIN keeps categories that have no products.
select c.name, count(p.id) as products
from public.category as c
left join public.products as p on p.category_id = c.id
group by c.id, c.name
order by c.id;

-- 7. Change one product's image. The WHERE clause targets one row and RETURNING shows it.
update public.products
set image = 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=400'
where name = 'Ruled Notebook'
  and category_id = (select id from public.category where name = 'Stationery')
returning id, name, image;
