// lib/dashboard/fetchers.ts
import { createClient } from "@/lib/supabase/client";
import { PUBLIC_LINK_COLUMNS } from "@/config/linkColumns";
import type { LinkItem } from "@/components/dashboard/links/types";
import type { ClickRange, LinkList } from "./cache";

export async function fetchLinks(uid: string, list: LinkList): Promise<LinkItem[]> {
  const deleted = list === "trash";
  const { data, error } = await createClient()
    .from("links")
    .select(PUBLIC_LINK_COLUMNS)
    .eq("owner", uid)
    .eq("is_deleted", deleted)
    .order(deleted ? "deleted_at" : "created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as LinkItem[];
}

/** GET a JSON API that answers `{ data }` or `{ error }`. */
export async function fetchApi<T>(url: string, fallback: string): Promise<T> {
  const res = await fetch(url);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? fallback);
  return json.data as T;
}

export interface ClickEvent {
  id: string;
  link_id: string;
  country: string | null;
  country_code: string | null;
  device_type: string | null;
  browser: string | null;
  os: string | null;
  clicked_at: string;
}

const CLICK_COLUMNS = "id, link_id, country, country_code, device_type, browser, os, clicked_at";

export const rangeDays = (range: ClickRange) => (range === "7d" ? 7 : range === "90d" ? 90 : 30);

export async function fetchClicks(uid: string, linkId: string | undefined, range: ClickRange): Promise<ClickEvent[]> {
  const since = new Date();
  since.setDate(since.getDate() - rangeDays(range));
  // The join filters by owner in the database, so the link list is not needed first.
  let query = createClient()
    .from("click_events")
    .select(`${CLICK_COLUMNS}, links!inner()`)
    .eq("links.owner", uid)
    .eq("links.is_deleted", false)
    .gte("clicked_at", since.toISOString())
    .order("clicked_at", { ascending: false })
    .limit(5000);
  if (linkId) query = query.eq("link_id", linkId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as ClickEvent[];
}

export type LastClick = { country: string | null; city: string | null };

/** Where each link was last clicked from. One row per link, picked by the database. */
export async function fetchLastClicks(linkIds: readonly string[]): Promise<Record<string, LastClick>> {
  const { data, error } = await createClient()
    .from("links")
    .select("id, click_events(country, city, clicked_at)")
    .in("id", [...linkIds])
    .order("clicked_at", { referencedTable: "click_events", ascending: false })
    .limit(1, { referencedTable: "click_events" });
  if (error) throw new Error(error.message);
  const out: Record<string, LastClick> = {};
  (data ?? []).forEach((row) => {
    const click = (row.click_events as LastClick[])[0];
    if (click) out[row.id as string] = click;
  });
  return out;
}

export async function fetchProfileName(uid: string): Promise<string> {
  const { data, error } = await createClient().from("users").select("name").eq("id", uid).maybeSingle();
  if (error) throw new Error(error.message);
  return typeof data?.name === "string" ? data.name : "";
}
