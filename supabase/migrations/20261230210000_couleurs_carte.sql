-- Le gérant personnalise les couleurs de chaque carte : { "tampons": { "card": "#...", ... }, ... }.
-- Un dessin absent garde ses couleurs de départ. Le détail est vérifié dans src/config/card-colors.ts.

alter table public.businesses
  add column card_colors jsonb not null default '{}'
    check (jsonb_typeof(card_colors) = 'object' and length(card_colors::text) <= 2000);
grant update (card_colors) on public.businesses to authenticated;
