// VISIONA — Curated Unsplash Photo IDs
// 40+ specific photo IDs for interior design. Never keyword-based URLs.
// Format: https://images.unsplash.com/photo-{ID}?w={W}&q=90&auto=format&fit=crop

const BASE = 'https://images.unsplash.com/photo-';
const Q = '?q=90&auto=format&fit=crop';

export function unsplash(id: string, w = 800): string {
  return `${BASE}${id}${Q}&w=${w}`;
}

// ── Living Rooms ────────────────────────────────────────
export const LIVING_ROOMS = [
  '1618221195710-dd6b41faaea6', // Scandi living, wood + white
  '1616486338812-3dadae4b4ace', // Minimal living, light tones
  '1600210492486-724fe5c67fb0', // Boho warm living
  '1600585154340-be6161a56a0c', // Modern luxury villa
  '1600607687644-aac4c3eac7f4', // Industrial loft
  '1617806118233-18e1de247200', // Boho textured
  '1586023492125-27b2c045efd7', // Clean living room
  '1617325247661-675ab4b64ae2', // Contemporary warm
  '1600566753086-00f18fb6b3ea', // Neutral minimal
  '1600573472556-e8c5d7bf7b82', // Dark accent wall
];

// ── Bedrooms ────────────────────────────────────────────
export const BEDROOMS = [
  '1540518614846-7eded433c457', // Mid-century bedroom
  '1616594039964-ae9021a400a0', // Modern white bedroom
  '1560185007660-eea0b44e0987', // Cozy minimal bed
  '1617325247661-675ab4b64ae2', // Warm bedroom
  '1631679706909-1844bbd07221', // Scandi bedroom
];

// ── Kitchens ────────────────────────────────────────────
export const KITCHENS = [
  '1556909114-44e3e70034e2', // Bright white kitchen
  '1556909172-54557c7e4fb7', // Modern island kitchen
  '1600585152220-90363fe7e115', // Warm wood kitchen
  '1588854337236-6889d631faa8', // Minimal kitchen
  '1606744824163-985d376605aa', // Dark modern kitchen
];

// ── Bathrooms ───────────────────────────────────────────
export const BATHROOMS = [
  '1552321554-5fefe8c9ef14', // Minimal spa bath
  '1600566752355-35792bedcfea', // Modern marble bath
  '1507652313519-d4e9174996dd', // Warm timber bath
];

// ── Indian Homes ────────────────────────────────────────
export const INDIAN_HOMES = [
  '1600210492486-724fe5c67fb0', // Warm ethnic living
  '1617806118233-18e1de247200', // Textured boho
  '1600573472556-e8c5d7bf7b82', // Contemporary Indian
  '1600585154340-be6161a56a0c', // Villa space
];

// ── Furniture Close-ups ─────────────────────────────────
export const FURNITURE = [
  '1555041469-a586c61ea9bc', // Sofa
  '1634712282287-14ed57b9cc89', // Coffee table
  '1507473885765-e6ed057ab6fe', // Floor lamp
  '1592078615290-033ee584e267', // Wishbone chair
  '1594620302200-9a762244a156', // Shelf unit
  '1600166898405-da9535204843', // Jute rug
  '1581783898382-80983a3d3395', // Terracotta vase
  '1524484485831-a92ffc0de03f', // Pendant light
];

// ── Decor & Details ─────────────────────────────────────
export const DECOR = [
  '1459411552884-841db9b3cc2a', // Snake plant
  '1438761681033-6461ffad8d80', // Portrait (avatar)
  '1586023492125-27b2c045efd7', // Space detail
  '1618221195710-dd6b41faaea6', // Interior sweep
];

// ── Declutter Pairs (SAME room, before/after) ───────────
// These must be visually related rooms for the comparison slider.
export const DECLUTTER_PAIRS = [
  {
    original: unsplash('1618221195710-dd6b41faaea6', 1200),  // Furnished living
    decluttered: unsplash('1586023492125-27b2c045efd7', 1200), // Clean/empty version
  },
  {
    original: unsplash('1600585154340-be6161a56a0c', 1200),
    decluttered: unsplash('1600566753086-00f18fb6b3ea', 1200),
  },
];

// ── Hero / Feature images ───────────────────────────────
export const HERO = {
  auth: unsplash('1600585154340-be6161a56a0c', 1200),
  onboarding: unsplash('1618221195710-dd6b41faaea6', 1200),
  processingAi: unsplash('1616486338812-3dadae4b4ace', 800),
  canvasEditor: unsplash('1618221195710-dd6b41faaea6', 1200),
  export: unsplash('1618221195710-dd6b41faaea6', 1200),
  checkout: unsplash('1618221195710-dd6b41faaea6', 1200),
};

// Convenience: get N random images from a category
export function getRandomImages(category: string[], count: number): string[] {
  const shuffled = [...category].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map((id) => unsplash(id));
}
