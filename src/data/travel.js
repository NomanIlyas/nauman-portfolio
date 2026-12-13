/**
 * Travel map — single source of truth for visited countries and stats.
 *
 * How to add a visited country:
 *   1. Append `{ code: 'XX', name: 'English Name' }` to `countries` below
 *      (ISO 3166-1 alpha-2). The shape/centroid come from world-paths.json;
 *      the map highlights that area in teal.
 *   2. Optional: set `current: true` on one country for the “current location”
 *      pin (Spain flag marker). Only one country should have this.
 *   3. Update `stats` if needed — `countriesVisited` is a display string
 *      (e.g. "7–10"), not computed from the array length.
 *
 * Every country on the map can be hovered/tapped for a pop-out + localized
 * name (Intl.DisplayNames). Tiny visited countries (below the area threshold
 * in world-paths.json) also get a small teal dot + larger hit target.
 *
 * Geometry: src/data/world-paths.json
 *   regenerate with `npm run generate-world-paths` (dev-only; needs world-atlas).
 */

module.exports = {
  /** Display stats — not derived from the countries array */
  stats: {
    countriesVisited: '7–10',
    continentsExplored: '2',
  },

  /**
   * Visited countries. `code` must exist in world-paths.json.
   * `name` is the English fallback when Intl.DisplayNames is unavailable.
   * `current: true` marks the home / current-location pin.
   */
  countries: [
    { code: 'ES', name: 'Spain', current: true },
    { code: 'SA', name: 'Saudi Arabia' },
    { code: 'PK', name: 'Pakistan' },
    { code: 'QA', name: 'Qatar' },
    { code: 'MY', name: 'Malaysia' },
    { code: 'SG', name: 'Singapore' },
    { code: 'ID', name: 'Indonesia' },
  ],
};
