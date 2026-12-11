import type { SectorGroupId } from "@/data/investment-sectors";

/** Same-page request from the category showcase to the sector directory: filter, then scroll into view. */
export const SECTOR_FILTER_EVENT = "inv:sector-filter";

export function requestSectorFilter(id: SectorGroupId) {
  window.dispatchEvent(new CustomEvent<SectorGroupId>(SECTOR_FILTER_EVENT, { detail: id }));
  // Keep the address shareable (?category=, as in the existing deep links) without a navigation. No hash here: the router
  // would treat it as an anchor and run its own scroll on top of the caller's.
  const url = new URL(window.location.href);
  url.searchParams.set("category", id);
  url.searchParams.delete("sector");
  url.hash = "";
  window.history.replaceState(window.history.state, "", url);
}
