"use client";

import useSWR, { preload } from "swr";
import { useUser } from "@/hooks/useUser";
import { keys, type ClickRange } from "@/lib/dashboard/cache";
import { fetchApi, fetchClicks, fetchLastClicks, fetchLinks, fetchProfileName } from "@/lib/dashboard/fetchers";

export type BioPageRow = {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  theme: unknown;
  draft: unknown;
  is_published: boolean;
  published_at: string | null;
  updated_at: string;
  has_unpublished_changes: boolean;
};

export type DayCount = { day: string; count: number };
export type DailyClicks = { click_date: string; count: number };
type Stats = { links: DayCount[]; clicks: DayCount[]; qr: DayCount[]; bio: DayCount[] };

const loadBioPages = () => fetchApi<BioPageRow[]>("/api/bio/pages", "Failed to load bio pages");
const loadStats = () => fetchApi<Stats>("/api/analytics/stats", "Failed to load stats");

export function useBioPages() {
  const { user } = useUser();
  return useSWR(user ? keys.bioPages(user.id) : null, loadBioPages);
}

export function useStats() {
  const { user } = useUser();
  return useSWR(user ? keys.stats(user.id) : null, loadStats);
}

/** Keeps the old chart on screen while another range loads. */
export function useDailyClicks(range: ClickRange) {
  const { user } = useUser();
  return useSWR(
    user ? keys.dailyClicks(user.id, range) : null,
    ([, , r]) => fetchApi<DailyClicks[]>(`/api/analytics/overview?range=${r}`, "Failed to load analytics"),
    { keepPreviousData: true }
  );
}

export function useClicks(linkId: string | undefined, range: ClickRange) {
  const { user } = useUser();
  return useSWR(user ? keys.clicks(user.id, linkId, range) : null, ([, uid, , r]) => fetchClicks(uid, linkId, r));
}

export function useLastClicks(linkIds: string[]) {
  const { user } = useUser();
  return useSWR(user && linkIds.length ? keys.lastClicks(user.id, linkIds) : null, () => fetchLastClicks(linkIds));
}

/** Name from the users table; only asked for when the account itself has no name. */
export function useProfileName(needed: boolean) {
  const { user } = useUser();
  return useSWR(user && needed ? keys.profileName(user.id) : null, ([, uid]) => fetchProfileName(uid));
}

/** Starts loading a page's data while the pointer is on its link. Does nothing if it is cached. */
export function warmPage(href: string, uid: string, isCached: (key: readonly unknown[]) => boolean) {
  const linksKey = keys.links(uid, href === "/dashboard/deleted" ? "trash" : "live");
  if (href === "/dashboard/bio-pages") {
    const key = keys.bioPages(uid);
    if (!isCached(key)) void preload(key, loadBioPages);
    return;
  }
  if (href === "/dashboard/settings" || href === "/dashboard/domains") return;
  if (!isCached(linksKey)) void preload(linksKey, ([, owner, list]) => fetchLinks(owner, list));
  if (href === "/dashboard/analytics") {
    const stats = keys.stats(uid);
    const daily = keys.dailyClicks(uid, "30d");
    const clicks = keys.clicks(uid, undefined, "30d");
    const bio = keys.bioPages(uid);
    if (!isCached(stats)) void preload(stats, loadStats);
    if (!isCached(bio)) void preload(bio, loadBioPages);
    if (!isCached(daily)) void preload(daily, ([, , r]) => fetchApi<DailyClicks[]>(`/api/analytics/overview?range=${r}`, "Failed to load analytics"));
    if (!isCached(clicks)) void preload(clicks, ([, owner, , r]) => fetchClicks(owner, undefined, r));
  }
}
