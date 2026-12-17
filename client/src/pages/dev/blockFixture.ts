import type { PublicProfile } from "@/shared/api/publicProfile";

/** A mock app screenshot (wide, light UI), so "fit" mode has something worth showing whole. */
function screenshot() {
  const bars = [0, 1, 2, 3, 4]
    .map((i) => `<rect x="40" y="${150 + i * 56}" width="180" height="28" rx="8" fill="${i === 1 ? "#ffedd5" : "#f4f4f5"}"/>`)
    .join("");
  const cards = [0, 1, 2]
    .map((i) => `<rect x="${270 + i * 300}" y="150" width="280" height="150" rx="16" fill="#ffffff" stroke="#e4e4e7"/><rect x="${294 + i * 300}" y="178" width="120" height="14" rx="7" fill="#d4d4d8"/><rect x="${294 + i * 300}" y="210" width="80" height="34" rx="8" fill="${i === 0 ? "#f97316" : "#18181b"}"/>`)
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750"><rect width="1200" height="750" fill="#fafafa"/><rect width="1200" height="72" fill="#ffffff"/><rect y="72" width="1200" height="1" fill="#e4e4e7"/><circle cx="48" cy="36" r="14" fill="#f97316"/><rect x="74" y="28" width="110" height="16" rx="8" fill="#18181b"/><rect x="1040" y="22" width="120" height="30" rx="15" fill="#18181b"/>${bars}${cards}<rect x="270" y="330" width="880" height="370" rx="16" fill="#ffffff" stroke="#e4e4e7"/><polyline points="310,640 420,560 530,600 640,480 750,520 860,420 970,450 1100,380" fill="none" stroke="#f97316" stroke-width="5" stroke-linejoin="round"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * The demo page for checking a template's consistency: a text block near the top, then "Links" with a featured
 * link without a picture, a featured link with one and two classic links, then "Videos", a side-by-side section with three videos.
 * Used by the dev-only block gallery (/dev/blocks).
 */
export const BLOCK_FIXTURE: PublicProfile = {
  firstName: "Alex",
  lastName: "Rivera",
  username: "alex",
  displayName: "Alex Rivera",
  bio: "Product designer & front-end developer.",
  country: "US",
  state: "CA",
  links: [
    { id: "l1", title: "MongoDB Atlas", url: "https://cloud.mongodb.com", layout: "featured" },
    { id: "l2", title: "Orbfolio dashboard", url: "https://example.com", layout: "featured", thumbnail: screenshot() },
    { id: "l3", title: "Newsletter", url: "https://substack.com", layout: "classic", highlight: true },
    { id: "l4", title: "Book a call", url: "https://cal.com", layout: "classic" },
    { id: "l5", title: "GitHub", url: "https://github.com/orbfolio", layout: "classic" },
    { id: "l6", title: "YouTube", url: "https://youtube.com/@orbfolio", layout: "classic" },
  ],
  blocks: [
    {
      id: "b1",
      type: "text",
      placement: "top",
      data: {
        body: "I design calm, useful software for small creative teams. Right now I'm building tools that help studios share their work, keep track of clients and get paid on time, without the busywork.",
      },
    },
    { id: "b2", type: "header", placement: "top", data: { text: "Links" } },
    // A side-by-side section: its videos are cards in a row that scrolls sideways.
    { id: "b3", type: "header", placement: "afterLink", afterLinkId: "l4", data: { text: "Videos", arrange: "carousel" } },
    {
      id: "b4",
      type: "video",
      title: "Big Buck Bunny",
      placement: "afterLink",
      afterLinkId: "l4",
      data: { provider: "youtube", embedId: "aqz-KE-bpKQ", url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ", duration: 635, mode: "embed" },
    },
    {
      id: "b5",
      type: "video",
      title: "Sintel: an open movie",
      placement: "afterLink",
      afterLinkId: "l4",
      data: { provider: "youtube", embedId: "eRsGyueVLvQ", url: "https://www.youtube.com/watch?v=eRsGyueVLvQ", duration: 1283, mode: "embed" },
    },
    {
      id: "b6",
      type: "video",
      title: "Tears of Steel",
      placement: "afterLink",
      afterLinkId: "l4",
      data: { provider: "youtube", embedId: "R6MlUcmOul8", url: "https://www.youtube.com/watch?v=R6MlUcmOul8", duration: 734, mode: "embed" },
    },
  ],
};
