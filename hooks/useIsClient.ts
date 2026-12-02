"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => undefined;

/** False in the prebuilt HTML, true in the browser. For anything that depends on the current time. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
