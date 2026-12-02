"use client";

import { useEffectEvent, useLayoutEffect } from "react";

/**
 * Next.js keeps recently visited pages alive (hidden), including what was typed in them.
 * Runs `reset` when the page is left, so it opens clean next time.
 */
export function useResetOnHide(reset: () => void) {
  const onHide = useEffectEvent(reset);
  useLayoutEffect(() => () => onHide(), []);
}
