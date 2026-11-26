begin;

create schema costofacil;
revoke all on schema costofacil from public, anon, authenticated;
grant usage on schema costofacil to authenticated;

create table costofacil.spaces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('business', 'personal')),
  unique (owner_id, kind)
);

create table costofacil.products (
  space_id uuid not null references costofacil.spaces (id) on delete cascade,
  id uuid not null,
  revision integer not null default 1 check (revision > 0),
  body jsonb not null,
  price_cents bigint not null check (price_cents > 0),
  updated_at timestamptz not null default now(),
  primary key (space_id, id)
);

create table costofacil.quotes (
  space_id uuid not null references costofacil.spaces (id) on delete cascade,
  id uuid not null,
  product_id uuid,
  revision integer not null default 1 check (revision > 0),
  body jsonb not null,
  calculation jsonb,
  saved_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (space_id, id),
  foreign key (space_id, product_id) references costofacil.products (space_id, id),
  check ((calculation is null) = (saved_at is null))
);

alter table costofacil.spaces enable row level security;
alter table costofacil.products enable row level security;
alter table costofacil.quotes enable row level security;

revoke all on all tables in schema costofacil from public, anon, authenticated;
grant select on costofacil.spaces, costofacil.products, costofacil.quotes to authenticated;

create policy own_spaces on costofacil.spaces
  for select to authenticated using (owner_id = (select auth.uid()));

create policy own_business_products on costofacil.products
  for select to authenticated using (
    space_id in (select id from costofacil.spaces
                 where owner_id = (select auth.uid()) and kind = 'business')
  );

create policy own_business_quotes on costofacil.quotes
  for select to authenticated using (
    space_id in (select id from costofacil.spaces
                 where owner_id = (select auth.uid()) and kind = 'business')
  );

create view public.cf_spaces with (security_invoker = true) as
  select id, kind from costofacil.spaces;
create view public.cf_products with (security_invoker = true) as
  select space_id, id, revision, body, price_cents, updated_at from costofacil.products;
create view public.cf_quotes with (security_invoker = true) as
  select space_id, id, product_id, revision, body, calculation, saved_at, updated_at
  from costofacil.quotes;

revoke all on public.cf_spaces, public.cf_products, public.cf_quotes
  from public, anon, authenticated;
grant select on public.cf_spaces, public.cf_products, public.cf_quotes to authenticated;

create function costofacil.require_business(p_space uuid) returns void
language plpgsql stable set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from costofacil.spaces
    where id = p_space and owner_id = auth.uid() and kind = 'business'
  ) then
    raise exception 'Espacio no disponible' using errcode = '42501';
  end if;
end
$$;

create function costofacil.fixed_number(p_value text, p_digits integer, p_max numeric)
returns numeric
language plpgsql immutable set search_path = ''
as $$
declare
  value numeric;
begin
  if p_value is null or p_value !~ ('^[0-9]{1,6}([.,][0-9]{1,' || p_digits || '})?$') then
    raise exception 'Importe, cantidad o porcentaje inválido' using errcode = '22023';
  end if;

  value := replace(p_value, ',', '.')::numeric;
  if value > p_max then
    raise exception 'Importe, cantidad o porcentaje fuera de rango' using errcode = '22023';
  end if;
  return value;
end
$$;

create function costofacil.check_body(p_body jsonb, p_complete boolean)
returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
  item jsonb;
  item_id uuid;
  seen_ids uuid[] := '{}';
  material_cost bigint := 0;
  labor_cost bigint := 0;
  other_cost bigint := 0;
  line_cost bigint;
  cost bigint;
  profit bigint;
  quantity numeric;
  unit_cost numeric;
  markup numeric;
begin
  if p_body is null or pg_column_size(p_body) > 65536
    or jsonb_typeof(p_body) is distinct from 'object'
    or jsonb_typeof(p_body->'name') is distinct from 'string'
    or jsonb_typeof(p_body->'description') is distinct from 'string'
    or jsonb_typeof(p_body->'markup') is distinct from 'string'
    or jsonb_typeof(p_body->'lines') is distinct from 'array'
    or length(p_body->>'name') > 100
    or length(p_body->>'description') > 240
    or length(p_body->>'markup') > 10
  then
    raise exception 'Formato de cotización inválido' using errcode = '22023';
  end if;

  if (p_body - array['name', 'description', 'markup', 'lines']) <> '{}'::jsonb
    or jsonb_array_length(p_body->'lines') > 60
  then
    raise exception 'Formato de cotización inválido' using errcode = '22023';
  end if;

  if p_complete then
    if (p_body->>'name') !~ '[^[:space:]]' then
      raise exception 'Escribe el nombre del trabajo' using errcode = '22023';
    end if;
    markup := costofacil.fixed_number(p_body->>'markup', 2, 1000);
  end if;

  for item in select value from jsonb_array_elements(p_body->'lines') loop
    if jsonb_typeof(item) is distinct from 'object'
      or jsonb_typeof(item->'id') is distinct from 'string'
      or jsonb_typeof(item->'category') is distinct from 'string'
      or jsonb_typeof(item->'label') is distinct from 'string'
      or jsonb_typeof(item->'unit') is distinct from 'string'
      or jsonb_typeof(item->'quantity') is distinct from 'string'
      or jsonb_typeof(item->'unitCost') is distinct from 'string'
      or (item->>'id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      or (item->>'category') not in ('materials', 'labor', 'other')
      or length(item->>'label') > 100
      or length(item->>'unit') > 24
      or length(item->>'quantity') > 12
      or length(item->>'unitCost') > 12
    then
      raise exception 'Formato de partida inválido' using errcode = '22023';
    end if;

    item_id := (item->>'id')::uuid;
    if (item - array['id', 'category', 'label', 'unit', 'quantity', 'unitCost']) <> '{}'::jsonb
      or item_id = any(seen_ids)
    then
      raise exception 'Formato de partida inválido' using errcode = '22023';
    end if;
    seen_ids := array_append(seen_ids, item_id);

    if p_complete then
      quantity := costofacil.fixed_number(item->>'quantity', 3, 100000);
      unit_cost := costofacil.fixed_number(item->>'unitCost', 2, 100000);
      if (item->>'label') !~ '[^[:space:]]' or quantity <= 0 then
        raise exception 'Completa el concepto y la cantidad de cada partida' using errcode = '22023';
      end if;

      line_cost := round(quantity * unit_cost * 100);
      case item->>'category'
        when 'materials' then material_cost := material_cost + line_cost;
        when 'labor' then labor_cost := labor_cost + line_cost;
        when 'other' then other_cost := other_cost + line_cost;
      end case;
    end if;
  end loop;

  if not p_complete then return null; end if;
  cost := material_cost + labor_cost + other_cost;
  if cost <= 0 then
    raise exception 'El costo debe ser mayor que cero' using errcode = '22023';
  end if;

  profit := round(cost * markup / 100);
  return jsonb_build_object(
    'costCents', cost, 'profitCents', profit, 'priceCents', cost + profit,
    'subtotals', jsonb_build_object('materials', material_cost, 'labor', labor_cost, 'other', other_cost)
  );
end
$$;

revoke all on all functions in schema costofacil from public, anon, authenticated;

create function public.cf_bootstrap() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  member uuid := auth.uid();
  business_id uuid;
begin
  if member is null then
    raise exception 'Sesión requerida' using errcode = '42501';
  end if;

  insert into costofacil.spaces (owner_id, kind)
  values (member, 'business'), (member, 'personal')
  on conflict (owner_id, kind) do nothing;
  select id into strict business_id
  from costofacil.spaces where owner_id = member and kind = 'business';
  return business_id;
end
$$;

create function public.cf_save_product(
  p_space uuid, p_id uuid, p_expected_revision integer, p_body jsonb
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  product costofacil.products%rowtype;
  price bigint;
begin
  perform costofacil.require_business(p_space);
  if p_id is null or p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Identificador o versión inválidos' using errcode = '22023';
  end if;
  price := (costofacil.check_body(p_body, true)->>'priceCents')::bigint;

  if p_expected_revision = 0 then
    insert into costofacil.products (space_id, id, body, price_cents)
    values (p_space, p_id, p_body, price)
    on conflict (space_id, id) do nothing returning * into product;
    if found then return to_jsonb(product); end if;
  end if;

  select * into product from costofacil.products
  where space_id = p_space and id = p_id for update;

  if not found then
    raise exception 'Producto no disponible' using errcode = 'P0002';
  end if;
  if product.body = p_body and product.revision >= p_expected_revision then
    return to_jsonb(product);
  end if;
  if product.revision <> p_expected_revision then
    raise exception 'El producto cambió en otra sesión' using errcode = '40001';
  end if;

  update costofacil.products
  set body = p_body, price_cents = price, revision = revision + 1, updated_at = now()
  where space_id = p_space and id = p_id returning * into product;
  return to_jsonb(product);
end
$$;

create function public.cf_write_quote(
  p_space uuid, p_id uuid, p_expected_revision integer, p_product uuid, p_body jsonb, p_finalize boolean
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  quote costofacil.quotes%rowtype;
  totals jsonb;
  saved_time timestamptz;
begin
  perform costofacil.require_business(p_space);
  if p_id is null or p_expected_revision is null or p_expected_revision < 0 or p_finalize is null then
    raise exception 'Identificador, versión o estado inválido' using errcode = '22023';
  end if;

  totals := costofacil.check_body(p_body, p_finalize);
  if p_finalize then saved_time := now(); end if;

  if p_expected_revision = 0 then
    insert into costofacil.quotes (space_id, id, product_id, body, calculation, saved_at)
    values (p_space, p_id, p_product, p_body, totals, saved_time)
    on conflict (space_id, id) do nothing returning * into quote;
    if found then return to_jsonb(quote); end if;
  end if;

  select * into quote from costofacil.quotes
  where space_id = p_space and id = p_id for update;

  if not found then
    raise exception 'Cotización no disponible' using errcode = 'P0002';
  end if;
  if quote.product_id is not distinct from p_product and quote.body = p_body
    and quote.revision >= p_expected_revision
    and (not p_finalize or quote.saved_at is not null)
  then
    return to_jsonb(quote);
  end if;
  if quote.saved_at is not null or quote.revision <> p_expected_revision then
    raise exception 'La cotización cambió en otra sesión' using errcode = '40001';
  end if;

  update costofacil.quotes
  set product_id = p_product, body = p_body, calculation = totals, saved_at = saved_time,
      revision = revision + 1, updated_at = now()
  where space_id = p_space and id = p_id returning * into quote;
  return to_jsonb(quote);
end
$$;

revoke execute on function public.cf_bootstrap() from public, anon, authenticated;
revoke execute on function public.cf_save_product(uuid, uuid, integer, jsonb)
  from public, anon, authenticated;
revoke execute on function public.cf_write_quote(uuid, uuid, integer, uuid, jsonb, boolean)
  from public, anon, authenticated;
grant execute on function public.cf_bootstrap() to authenticated;
grant execute on function public.cf_save_product(uuid, uuid, integer, jsonb) to authenticated;
grant execute on function public.cf_write_quote(uuid, uuid, integer, uuid, jsonb, boolean)
  to authenticated;

commit;
