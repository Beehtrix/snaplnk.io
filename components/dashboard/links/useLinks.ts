"use client";

import { useCallback } from "react";
import useSWR, { mutate } from "swr";
import { useUser } from "@/hooks/useUser";
import { keys, prependLink, removeLink, replaceLink, updateLinkList, type LinkList } from "@/lib/dashboard/cache";
import { fetchLinks } from "@/lib/dashboard/fetchers";
import type { LinkItem, LinkPatch } from "./types";

const NONE: LinkItem[] = [];

/**
 * The signed-in user's links (live ones, or the trash with { deleted: true }). Cached for
 * the whole dashboard: pages open with the cached list and refresh it in the background.
 * Changes go through PATCH /api/links/:id so timestamps (archived_at, deleted_at, ...) stay in sync.
 */
export function useLinks({ deleted = false }: { deleted?: boolean } = {}) {
  const list: LinkList = deleted ? "trash" : "live";
  const other: LinkList = deleted ? "live" : "trash";
  const { user, loading: userLoading } = useUser();
  const uid = user?.id;
  const { data, error, mutate: reload } = useSWR(uid ? keys.links(uid, list) : null, ([, owner, which]) =>
    fetchLinks(owner, which)
  );

  /** PATCH a link. `optimistic` is applied right away and undone if it fails. */
  const updateLink = useCallback(
    async (id: string, patch: LinkPatch, optimistic?: Partial<LinkItem>): Promise<boolean> => {
      if (!uid) return false;
      let previous: Partial<LinkItem> | undefined;
      if (optimistic) {
        await updateLinkList(uid, list, (links) => {
          const before = links.find((l) => l.id === id);
          // Only the fields we touch, so undoing keeps other changes made meanwhile.
          if (before) previous = Object.fromEntries(Object.keys(optimistic).map((k) => [k, before[k as keyof LinkItem]]));
          return replaceLink(id, optimistic)(links);
        });
      }
      try {
        const res = await fetch(`/api/links/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(json.message ?? "Update failed");

        if (patch.isDeleted !== undefined && patch.isDeleted !== deleted) {
          // Moved between the live list and the trash.
          await updateLinkList(uid, list, removeLink(id));
          if (json.data) await updateLinkList(uid, other, prependLink(json.data));
          void mutate(keys.links(uid, other));
        } else if (json.data) {
          await updateLinkList(uid, list, replaceLink(id, json.data));
        }
        return true;
      } catch (err) {
        console.error("Link update failed:", err);
        if (previous) await updateLinkList(uid, list, replaceLink(id, previous));
        return false;
      }
    },
    [uid, list, other, deleted]
  );

  /** Permanently delete (DELETE /api/links/:id also removes the QR image from Cloudinary). */
  const purgeLink = useCallback(
    async (id: string) => {
      if (!uid) return false;
      try {
        const res = await fetch(`/api/links/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Delete failed");
        await updateLinkList(uid, list, removeLink(id));
        return true;
      } catch (err) {
        console.error("Link purge failed:", err);
        return false;
      }
    },
    [uid, list]
  );

  // A failed background refresh keeps the cached list on screen.
  let message: string | null = null;
  if (!userLoading && !data) {
    if (!uid) message = "Please sign in to view your links";
    else if (error) message = (error as Error).message || "Failed to load links";
  }

  return { links: data ?? NONE, loading: !data && !message, error: message, reload, updateLink, purgeLink };
}
