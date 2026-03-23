export interface Project {
  id: string;
  title: string;
  style: string;
  image: string;
  updatedAt: string;
  progress: number;
  items?: number;
  name?: string;
}

// Curated Unsplash interior photography — editorial quality
export const mockProjects: Project[] = [
  {
    id: '1',
    title: 'Living Room Oasis',
    name: 'Living Room Oasis',
    style: 'Scandinavian',
    image: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=800&q=90&auto=format&fit=crop',
    updatedAt: '2 days ago',
    progress: 100,
    items: 6,
  },
  {
    id: '2',
    title: 'Master Bedroom',
    name: 'Master Bedroom',
    style: 'Mid-Century',
    image: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=800&q=90&auto=format&fit=crop',
    updatedAt: '1 week ago',
    progress: 85,
    items: 4,
  },
  {
    id: '3',
    title: 'Kitchen Refresh',
    name: 'Kitchen Refresh',
    style: 'Minimalist',
    image: 'https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=800&q=90&auto=format&fit=crop',
    updatedAt: '2 weeks ago',
    progress: 60,
    items: 3,
  },
];

export const sampleRooms = [
  {
    id: 'sample1',
    name: 'Modern Living Room',
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=90&auto=format&fit=crop',
  },
  {
    id: 'sample2',
    name: 'Cozy Bedroom',
    image: 'https://images.unsplash.com/photo-1617325247661-675ab4b64ae2?w=800&q=90&auto=format&fit=crop',
  },
  {
    id: 'sample3',
    name: 'Bright Kitchen',
    image: 'https://images.unsplash.com/photo-1556909114-44e3e70034e2?w=800&q=90&auto=format&fit=crop',
  },
];
