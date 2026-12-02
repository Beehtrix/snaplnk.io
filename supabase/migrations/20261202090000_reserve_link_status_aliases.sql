-- Reserve short-link status page aliases so they cannot be claimed as usernames
-- or custom short codes. Keep in sync with lib/bio/reserved.ts.
insert into public.bio_reserved_usernames (username) values
  ('not_found'),
  ('link_not_found'),
  ('link_expired')
on conflict (username) do nothing;
