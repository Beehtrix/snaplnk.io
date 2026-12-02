// lib/auth/userStore.ts
import type { SupabaseClient, User } from "@supabase/supabase-js";

export type UserState = { user: User | null; loading: boolean };
type Auth = Pick<SupabaseClient["auth"], "onAuthStateChange" | "getUser">;

const INITIAL: UserState = { user: null, loading: true };

const changedAt = (u: User) => Date.parse(u.updated_at ?? "") || 0;

/**
 * Holds the signed-in user. The first value comes from the saved session (no network),
 * then one background request picks up changes made on another device.
 * `onSwitch` runs when the user signs out or a different user signs in.
 */
export function createUserStore(getAuth: () => Auth, onSwitch: () => void) {
  let state = INITIAL;
  let started = false;
  const listeners = new Set<() => void>();

  function set(user: User | null) {
    const prev = state.user;
    if (!state.loading && prev === user) return;
    // The saved session can be older than what the server already told us.
    if (prev && user && prev.id === user.id && changedAt(prev) > changedAt(user)) return;
    if (prev && prev.id !== user?.id) onSwitch();
    state = { user, loading: false };
    listeners.forEach((l) => l());
  }

  function start() {
    started = true;
    const auth = getAuth();
    let checked = false;
    auth.onAuthStateChange((_event, session) => {
      set(session?.user ?? null);
      if (checked || !session) return;
      checked = true;
      // Not inside the callback itself: Supabase holds its lock there.
      setTimeout(() => {
        auth
          .getUser()
          .then(({ data }) => data.user && set(data.user))
          .catch(() => undefined);
      }, 0);
    });
  }

  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      if (!started) start();
      return () => void listeners.delete(listener);
    },
    getSnapshot: () => state,
    getServerSnapshot: () => INITIAL,
    set,
  };
}
