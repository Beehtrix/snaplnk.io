// app/bio/[username]/page.tsx
// Public bio page. Served at /@username via the rewrite in next.config.ts.
// Reads ONLY the published snapshot through bio_get_public_page (security definer).
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import BioRenderer from "@/components/bio/BioRenderer";
import { normalizeUsername } from "@/lib/bio/reserved";
import { parseSnapshot } from "@/lib/bio/snapshot";
import { bioPageTag } from "@/lib/cache/keys";
import { getBaseUrl } from "@/lib/utils/baseUrl";

type Params = { params: Promise<{ username: string }> };

/**
 * One published page, cached per username. Publishing, unpublishing or deleting the page
 * clears its entry (expireBioPage), so the next visitor gets the new version.
 */
async function loadPage(username: string) {
  "use cache";
  cacheTag(bioPageTag(username));
  cacheLife("bioPage");

  const { data, error } = await createPublicClient().rpc("bio_get_public_page", { p_username: username });
  // Throwing keeps a database problem out of the cache.
  if (error) throw new Error(`[bio page] load: ${error.message}`);
  const row = Array.isArray(data) ? data[0] : null;
  if (!row?.published) return null;
  return { username: row.username as string, snapshot: parseSnapshot(row.published) };
}

async function findPage({ params }: Params) {
  const { username: raw } = await params;
  const username = normalizeUsername(safeDecode(raw));
  return /^[a-z0-9_]{3,30}$/.test(username) ? loadPage(username) : null;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

// Usernames are not known at build time. The single placeholder (never a valid username)
// lets every real page be built on its first visit, with a proper 404 status if missing.
export function generateStaticParams() {
  return [{ username: "-" }];
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const page = await findPage(props);
  if (!page) return { title: "Page not found · Snaplnk", robots: { index: false } };

  const name = page.snapshot.profile.display_name || `@${page.username}`;
  const url = `${getBaseUrl()}/@${page.username}`;
  const description = page.snapshot.profile.bio || `${name} on Snaplnk`;
  return {
    title: `${name} (@${page.username}) · Snaplnk`,
    description,
    alternates: { canonical: url },
    openGraph: { title: name, description, url, type: "profile" },
    twitter: { card: "summary", title: name, description },
  };
}

export default async function PublicBioPage(props: Params) {
  const page = await findPage(props);
  if (!page) notFound();
  return <CachedBio page={page} />;
}

async function CachedBio({ page }: { page: NonNullable<Awaited<ReturnType<typeof loadPage>>> }) {
  "use cache";
  cacheTag(bioPageTag(page.username));
  cacheLife("bioPage");

  const { profile, theme, doc } = page.snapshot;
  return (
    <BioRenderer
      profile={{ displayName: profile.display_name, bio: profile.bio }}
      theme={theme}
      blocks={doc.blocks}
      username={page.username}
      mode="public"
      frame="device"
    />
  );
}
