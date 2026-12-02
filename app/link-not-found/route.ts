import { linkStatusResponse } from "@/lib/links/statusPages";

/** Dedicated 404 page for missing short links (also reserved as an alias). */
export function GET() {
  return linkStatusResponse("not_found");
}
