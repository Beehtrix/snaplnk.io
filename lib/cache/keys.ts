// lib/cache/keys.ts
// Every cache key, tag and lifetime in one place, plus the helpers that clear them.
import { revalidateTag } from "next/cache";
import { forget } from "./remote";

// ---- Redis (shared database cache) -----------------------------------------
/** Short: also limits how long an edit made directly in the database stays hidden. */
export const LINK_TTL_SEC = 60;
export const STATS_TTL_SEC = 60;
export const CLICK_DAYS = [7, 30, 90] as const;

export const linkKey = (shortCode: string) => `link:${shortCode}`;
export const statsKey = (userId: string) => `stats:${userId}`;
export const dailyClicksKey = (userId: string, days: number) => `daily-clicks:${userId}:${days}`;

/** Call after a link is created, changed or deleted. */
export async function forgetLinks(userId: string, shortCodes: readonly string[]): Promise<void> {
  await forget(statsKey(userId), ...CLICK_DAYS.map((d) => dailyClicksKey(userId, d)), ...shortCodes.map(linkKey));
}

// ---- Next.js cache tags ----------------------------------------------------
export const bioPageTag = (username: string) => `bio:${username.toLowerCase()}`;
export const ADMIN_STATS_TAG = "admin-stats";

/** Call after a bio page is published, unpublished or deleted. The next visit is fresh. */
export function expireBioPage(username: string | null | undefined): void {
  if (username) revalidateTag(bioPageTag(username), { expire: 0 });
}
