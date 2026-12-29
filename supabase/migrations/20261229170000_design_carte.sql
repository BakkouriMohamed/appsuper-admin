-- Le gérant choisit le dessin de la carte de ses clients. Les dessins sont dans src/config/card-designs.ts.

alter table public.businesses
  add column card_design text not null default 'tampons'
    check (card_design in ('tampons', 'remplit', 'chiffre', 'ticket', 'chemin', 'etageres'));
grant update (card_design) on public.businesses to authenticated;
