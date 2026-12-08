/**
 * realmConfig.js
 *
 * Central configuration for the Forgotten Realm intro environments.
 *
 * Owner: update the video and fallback paths here when assets are ready.
 * No other file needs to change.
 *
 * Fields per realm:
 *   id          — machine identifier (do not change without updating selectors)
 *   name        — display label (not currently shown to visitors)
 *   video       — path relative to /public, served from the root at runtime
 *   fallback    — path to the static image shown when video is unavailable
 */

const REALMS = [
  {
    id: "gothic-kingdom",
    name: "Gothic Kingdom",
    video: "D:\Projects\Carl Chronicles\public\video\video 3.mp4"
    fallback: "/forgotten-realm/gothic-kingdom/fallback.webp",
  },
  {
    id: "lost-frontier",
    name: "Lost Frontier",
    video: "/forgotten-realm/lost-frontier/background.mp4",
    fallback: "/forgotten-realm/lost-frontier/fallback.webp",
  },
  {
    id: "celestial-realm",
    name: "Celestial Realm",
    video: "/forgotten-realm/celestial-realm/background.mp4",
    fallback: "/forgotten-realm/celestial-realm/fallback.webp",
  },
];

export default REALMS;
