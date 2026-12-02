-- Indexes for the queries the dashboard and analytics run most.
-- Safe to run more than once.
-- On a large, busy table run each statement by hand with CREATE INDEX CONCURRENTLY
-- (outside a transaction) so writes are not blocked while it builds.

-- "My links" / trash: owner's links, newest first.
create index if not exists links_owner_deleted_created_idx
  on public.links (owner, is_deleted, created_at desc);

-- Analytics and "last clicked from": clicks of a link, newest first.
create index if not exists click_events_link_clicked_idx
  on public.click_events (link_id, clicked_at desc);
