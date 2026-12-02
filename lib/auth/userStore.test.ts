import { describe, expect, it, vi } from "vitest";
import type { User } from "@supabase/supabase-js";
import { createUserStore } from "./userStore";

const user = (id: string, updated_at = "2026-01-01T00:00:00Z", name = id) =>
  ({ id, updated_at, user_metadata: { name } }) as unknown as User;

function setup(fresh: User | null = null) {
  let emit: (u: User | null) => void = () => undefined;
  const getUser = vi.fn(async () => ({ data: { user: fresh } }));
  const onSwitch = vi.fn();
  const onAuthStateChange = vi.fn((cb: (e: string, s: { user: User } | null) => void) => {
    emit = (u) => cb("SIGNED_IN", u && { user: u });
  });
  const store = createUserStore(() => ({ onAuthStateChange, getUser }) as never, onSwitch);
  return { store, getUser, onSwitch, onAuthStateChange, emit: (u: User | null) => emit(u) };
}

describe("user store", () => {
  it("listens once, no matter how many components use it", () => {
    const t = setup();
    t.store.subscribe(() => undefined);
    t.store.subscribe(() => undefined);
    expect(t.onAuthStateChange).toHaveBeenCalledTimes(1);
  });

  it("shows the saved user first, then the fresh one, with a single request", async () => {
    const t = setup(user("a", "2026-02-01T00:00:00Z", "new name"));
    t.store.subscribe(() => undefined);
    expect(t.store.getSnapshot().loading).toBe(true);
    t.emit(user("a"));
    expect(t.store.getSnapshot()).toMatchObject({ loading: false, user: { id: "a" } });
    await vi.waitFor(() => expect(t.store.getSnapshot().user?.user_metadata.name).toBe("new name"));
    t.emit(user("a")); // an older saved copy must not win
    expect(t.store.getSnapshot().user?.user_metadata.name).toBe("new name");
    expect(t.getUser).toHaveBeenCalledTimes(1);
    expect(t.onSwitch).not.toHaveBeenCalled();
  });

  it("clears cached data on sign out and when another user signs in", () => {
    const t = setup();
    t.store.subscribe(() => undefined);
    t.emit(user("a"));
    t.emit(user("b"));
    expect(t.onSwitch).toHaveBeenCalledTimes(1);
    t.emit(null);
    expect(t.onSwitch).toHaveBeenCalledTimes(2);
    expect(t.store.getSnapshot()).toEqual({ user: null, loading: false });
  });
});
