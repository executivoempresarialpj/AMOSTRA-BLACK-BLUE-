alter table public.black_blue_catalog_products
  add column photo_fit text not null default 'contain'
    check (photo_fit in ('contain', 'cover')),
  add column photo_position_x smallint not null default 50
    check (photo_position_x between 0 and 100),
  add column photo_position_y smallint not null default 50
    check (photo_position_y between 0 and 100);
