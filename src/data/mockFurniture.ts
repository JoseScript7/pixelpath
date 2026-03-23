export interface FurnitureItem {
  id: string;
  name: string;
  category: string;
  priceInr: number;
  retailer: 'Pepperfry' | 'Urban Ladder' | 'IKEA India' | 'HomeLane' | 'Furlenco';
  image: string;
  matchScore: number;
  dimensions: string;
  material: string;
  sustainable: boolean;
  productUrl: string;
}

export const furnitureCategories = [
  'All', 'Sofas', 'Tables', 'Chairs', 'Lighting', 'Storage', 'Decor', 'Rugs',
];

// Indian retailers, all prices in INR
export const mockFurniture: FurnitureItem[] = [
  {
    id: 'f1',
    name: 'Nordic Linen Sofa',
    category: 'Sofas',
    priceInr: 58999,
    retailer: 'Pepperfry',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.94,
    dimensions: '228 × 95 × 83 cm',
    material: 'Cotton blend',
    sustainable: false,
    productUrl: 'https://www.pepperfry.com/',
  },
  {
    id: 'f2',
    name: 'Sheesham Coffee Table',
    category: 'Tables',
    priceInr: 12499,
    retailer: 'Urban Ladder',
    image: 'https://images.unsplash.com/photo-1634712282287-14ed57b9cc89?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.91,
    dimensions: '118 × 78 × 45 cm',
    material: 'Solid sheesham',
    sustainable: true,
    productUrl: 'https://www.urbanladder.com/',
  },
  {
    id: 'f3',
    name: 'Arc Floor Lamp',
    category: 'Lighting',
    priceInr: 15999,
    retailer: 'IKEA India',
    image: 'https://images.unsplash.com/photo-1507473885765-e6ed057ab6fe?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.88,
    dimensions: '38 × 38 × 163 cm',
    material: 'Brass & linen',
    sustainable: false,
    productUrl: 'https://www.ikea.com/in/',
  },
  {
    id: 'f4',
    name: 'Cane Wishbone Chair',
    category: 'Chairs',
    priceInr: 18999,
    retailer: 'Pepperfry',
    image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.92,
    dimensions: '56 × 52 × 76 cm',
    material: 'Teak & cane',
    sustainable: true,
    productUrl: 'https://www.pepperfry.com/',
  },
  {
    id: 'f5',
    name: 'Modular Shelf Unit',
    category: 'Storage',
    priceInr: 14999,
    retailer: 'HomeLane',
    image: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.95,
    dimensions: '77 × 39 × 147 cm',
    material: 'Engineered wood',
    sustainable: true,
    productUrl: 'https://www.homelane.com/',
  },
  {
    id: 'f6',
    name: 'Handwoven Jute Rug',
    category: 'Rugs',
    priceInr: 8499,
    retailer: 'Urban Ladder',
    image: 'https://images.unsplash.com/photo-1600166898405-da9535204843?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.86,
    dimensions: '240 × 170 cm',
    material: 'Natural jute',
    sustainable: true,
    productUrl: 'https://www.urbanladder.com/',
  },
  {
    id: 'f7',
    name: 'Terracotta Vase Set',
    category: 'Decor',
    priceInr: 2499,
    retailer: 'Pepperfry',
    image: 'https://images.unsplash.com/photo-1581783898382-80983a3d3395?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.89,
    dimensions: '15 × 15 × 30 cm',
    material: 'Terracotta',
    sustainable: true,
    productUrl: 'https://www.pepperfry.com/',
  },
  {
    id: 'f8',
    name: 'Pendant Globe Light',
    category: 'Lighting',
    priceInr: 6999,
    retailer: 'IKEA India',
    image: 'https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=400&q=90&auto=format&fit=crop',
    matchScore: 0.90,
    dimensions: '30 × 30 × 40 cm',
    material: 'Glass & brass',
    sustainable: false,
    productUrl: 'https://www.ikea.com/in/',
  },
];
