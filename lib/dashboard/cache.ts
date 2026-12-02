// lib/dashboard/cache.ts
// Browser-side cache for the dashboard (SWR, in memory only). Every key holds the user
// id, so one account can never see another account's data.
import { mutate } from "swr";
import type { LinkItem } from "@/components/dashboard/links/types";

export type LinkList = "live" | "trash";
export type ClickRange = "7d" | "30d" | "90d";

export const keys = {
  links: (uid: string, list: LinkList) => ["links", uid, list] as const,
  bioPages: (uid: string) => ["bio-pages", uid] as const,
  profileName: (uid: string) => ["profile-name", uid] as const,
  stats: (uid: string) => ["stats", uid] as const,
  dailyClicks: (uid: string, range: ClickRange) => ["daily-clicks", uid, range] as const,
  clicks: (uid: string, linkId: string | undefined, range: ClickRange) => ["clicks", uid, linkId ?? "all", range] as const,
  lastClicks: (uid: string, linkIds: readonly string[]) => ["last-clicks", uid, linkIds.join(",")] as const,
};

/** Drops everything. Used when the user signs out or a different user signs in. */
export function clearDashboardCache() {
  void mutate(() => true, undefined, { revalidate: false });
}

type Update = (list: LinkItem[]) => LinkItem[];

/** Changes one cached list in place. Does nothing if that list was never loaded. */
export function updateLinkList(uid: string, list: LinkList, update: Update) {
  return mutate<LinkItem[]>(keys.links(uid, list), (current) => (current ? update(current) : undefined), { revalidate: false });
}

export const replaceLink =
  (id: string, patch: Partial<LinkItem>): Update =>
  (list) =>
    list.map((l) => (l.id === id ? { ...l, ...patch } : l));

export const removeLink =
  (id: string): Update =>
  (list) =>
    list.filter((l) => l.id !== id);

export const prependLink =
  (link: LinkItem): Update =>
  (list) => [link, ...list.filter((l) => l.id !== link.id)];

/** A link was just created: show it everywhere without reloading the list. */
export function addCreatedLink(link: LinkItem) {
  if (!link?.id || !link.owner) return;
  void updateLinkList(link.owner, "live", prependLink(link));
  void mutate(keys.stats(link.owner));
}

/** Marks lists as out of date: refetched now if on screen, otherwise on the next visit. */
export function refreshLinks(uid: string) {
  void mutate(keys.links(uid, "live"));
  void mutate(keys.links(uid, "trash"));
  void mutate(keys.stats(uid));
}

export function refreshBioPages() {
  void mutate((key) => Array.isArray(key) && key[0] === "bio-pages");
}
