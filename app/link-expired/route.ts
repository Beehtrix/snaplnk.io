import { linkStatusResponse } from "@/lib/links/statusPages";

/** Dedicated 410 page for expired / over-limit short links (also reserved as an alias). */
export function GET() {
  return linkStatusResponse("expired");
}
