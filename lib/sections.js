/**
 * sections.js — content model for the full-screen panels.
 *
 * All copy here is ORIGINAL, descriptive text written for this educational
 * clone (it is not copied from spacex.com). Product names (Falcon 9, Dragon,
 * Starship, Starlink) are factual references.
 *
 * `image` points at a public-domain NASA photo downloaded into public/nasa/
 * (see public/nasa/CREDITS.json for the source + attribution of each). The
 * pure-CSS `scene` stays behind the photo as a graceful fallback if the file
 * is missing, so the page still renders offline. Re-fetch images any time with
 * `node scripts/fetch-nasa.mjs`.
 */

export const sections = [
  {
    id: "starship",
    scene: "scene-starship",
    image: "/nasa/starship.jpg",
    align: "center",
    eyebrow: "Next-generation launch system",
    title: "Starship",
    subtitle:
      "A fully reusable transportation system designed to carry crew and cargo to Earth orbit, the Moon, and beyond.",
    ctas: [
      { label: "Learn More", href: "#starship", variant: "outline" },
      { label: "Get Updates", href: "#subscribe", variant: "outline" },
    ],
  },
  {
    id: "falcon9",
    scene: "scene-falcon",
    image: "/nasa/falcon9.jpg",
    align: "center",
    eyebrow: "Workhorse of orbit",
    title: "Falcon 9",
    subtitle:
      "A two-stage rocket engineered for reliable and repeatable access to space, with a first stage built to land and fly again.",
    ctas: [{ label: "Learn More", href: "#falcon9", variant: "outline" }],
  },
  {
    id: "dragon",
    scene: "scene-dragon",
    image: "/nasa/dragon.jpg",
    align: "center",
    eyebrow: "Crew and cargo",
    title: "Dragon",
    subtitle:
      "A spacecraft designed to ferry people and supplies to orbit and return them safely to Earth.",
    ctas: [{ label: "Learn More", href: "#dragon", variant: "outline" }],
  },
  {
    id: "starlink",
    scene: "scene-starlink",
    image: "/nasa/starlink.jpg",
    align: "center",
    eyebrow: "Connectivity from space",
    title: "Starlink",
    subtitle:
      "A satellite constellation delivering high-speed, low-latency internet to users across the planet.",
    ctas: [
      { label: "Learn More", href: "#starlink", variant: "outline" },
      { label: "Order Now", href: "#subscribe", variant: "solid" },
    ],
  },
  {
    id: "human-spaceflight",
    scene: "scene-spaceflight",
    image: "/nasa/human-spaceflight.jpg",
    align: "center",
    eyebrow: "Beyond low Earth orbit",
    title: "Human Spaceflight",
    subtitle:
      "Building the vehicles and the path for people to live and work among the stars.",
    ctas: [
      { label: "Learn More", href: "#human-spaceflight", variant: "outline" },
    ],
  },
];

/** Top navigation labels → in-page anchors. */
export const navLinks = [
  { label: "Falcon 9", href: "#falcon9" },
  { label: "Dragon", href: "#dragon" },
  { label: "Starship", href: "#starship" },
  { label: "Human Spaceflight", href: "#human-spaceflight" },
  { label: "Starlink", href: "#starlink" },
];

/** Fuller menu shown in the slide-in overlay (right column = company links). */
export const menuColumns = [
  {
    heading: "Vehicles",
    links: [
      { label: "Falcon 9", href: "#falcon9" },
      { label: "Dragon", href: "#dragon" },
      { label: "Starship", href: "#starship" },
    ],
  },
  {
    heading: "Missions",
    links: [
      { label: "Human Spaceflight", href: "#human-spaceflight" },
      { label: "Rideshare", href: "#subscribe" },
      { label: "Starlink", href: "#starlink" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#subscribe" },
      { label: "Careers", href: "#subscribe" },
      { label: "Updates", href: "#subscribe" },
    ],
  },
];
