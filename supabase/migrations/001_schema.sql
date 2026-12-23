
begin;


-- Products table
create table products (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  url text not null,
  name text not null,
  current_price numeric(10,2) not null,
  currency text not null default 'USD',
  image_url text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Price history table
create table price_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade not null,
  price numeric(10,2) not null,
  currency text not null,
  checked_at timestamp with time zone default now()
);

-- Add unique constraint for upsert functionality
ALTER TABLE products
ADD CONSTRAINT products_user_url_unique UNIQUE (user_id, url);

-- Enable Row Level Security
alter table products enable row level security;
alter table price_history enable row level security;

-- Policies for products
create policy "Users can view their own products"
  on products for select
  using (auth.uid() = user_id);

create policy "Users can insert their own products"
  on products for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own products"
  on products for update
  using (auth.uid() = user_id);

create policy "Users can delete their own products"
  on products for delete
  using (auth.uid() = user_id);

-- Policies for price_history
create policy "Users can view price history for their products"
  on price_history for select
  using (
    exists (
      select 1 from products
      where products.id = price_history.product_id
      and products.user_id = auth.uid()
    )
  );

-- Indexes for performance
create index products_user_id_idx on products(user_id);
create index price_history_product_id_idx on price_history(product_id);
create index price_history_checked_at_idx on price_history(checked_at desc);

alter table products add constraint valid_price check (current_price > 0);
alter table products add constraint valid_link check (url ~ '^https?://');
grant select, insert, update, delete on products to authenticated;
grant select on price_history to authenticated;
grant all on products, price_history to service_role;

-- Commit the first observation and each price change with its product write.
create function public.record_price() returns trigger language plpgsql
security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.current_price is distinct from old.current_price
    or new.currency is distinct from old.currency then
    insert into public.price_history(product_id, price, currency)
    values(new.id, new.current_price, new.currency);
  end if;
  return new;
end;
$$;
revoke execute on function public.record_price() from public, anon, authenticated;
create trigger product_history after insert or update on products
for each row execute function public.record_price();
commit;
