export interface DesignStyle {
  id: string;
  name: string;
  subtitle: string;
  confidence: number;
  image: string;
  decisions: string[];
  colors: string[];
}

// Premium curated Unsplash interior style photos
export const designStyles: DesignStyle[] = [
  {
    id: 'scandinavian',
    name: 'Scandinavian',
    subtitle: 'Light, airy & functional',
    confidence: 0,
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=90&auto=format&fit=crop',
    decisions: [
      'White oak flooring with matte finish',
      'Neutral palette: ivory, fog gray, warm white',
      'Low-profile furniture with tapered legs',
    ],
    colors: ['#faf8f5', '#d4c5b2', '#8ba89a', '#2c3e50'],
  },
  {
    id: 'midcentury',
    name: 'Mid-Century Modern',
    subtitle: 'Retro elegance & clean lines',
    confidence: 0,
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=90&auto=format&fit=crop',
    decisions: [
      'Walnut wood accents with brass hardware',
      'Warm tones: mustard, teal, burnt orange',
      'Iconic statement furniture pieces',
    ],
    colors: ['#d4a574', '#2e6b62', '#c17817', '#3d2914'],
  },
  {
    id: 'industrial',
    name: 'Industrial',
    subtitle: 'Raw materials & exposed details',
    confidence: 0,
    image: 'https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=600&q=90&auto=format&fit=crop',
    decisions: [
      'Exposed brick and concrete textures',
      'Metal pipe shelving and Edison bulbs',
      'Distressed leather and aged wood',
    ],
    colors: ['#4a4a4a', '#8b4513', '#cd853f', '#2f2f2f'],
  },
  {
    id: 'boho',
    name: 'Boho Chic',
    subtitle: 'Earthy tones & textures',
    confidence: 0,
    image: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&q=90&auto=format&fit=crop',
    decisions: [
      'Layered textiles: jute, macramé, linen',
      'Earth tones with pops of terracotta',
      'Rattan and cane furniture accents',
    ],
    colors: ['#d2691e', '#deb887', '#8fbc8f', '#f5deb3'],
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    subtitle: 'Clean lines, serene spaces',
    confidence: 0,
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=90&auto=format&fit=crop',
    decisions: [
      'Monochromatic white and gray palette',
      'Hidden storage, no visible clutter',
      'Single statement art piece per wall',
    ],
    colors: ['#ffffff', '#e0e0e0', '#333333', '#f5f5f5'],
  },
];

// Time of Day — NO EMOJI, MaterialIcons only
export const timeOfDayOptions = [
  { id: 'morning', label: 'Morning', icon: 'wb-twilight' as const, description: 'Cool diffuse light' },
  { id: 'afternoon', label: 'Afternoon', icon: 'wb-sunny' as const, description: 'Harsh direct sunlight' },
  { id: 'sunset', label: 'Sunset', icon: 'wb-twilight' as const, description: 'Warm low-angle tones' },
  { id: 'night', label: 'Night', icon: 'nightlight' as const, description: 'Artificial point lights' },
];
