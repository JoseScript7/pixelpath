export interface PipelineStage {
  id: number;
  name: string;
  description: string;
  icon: string;
  duration: number; // ms
}

// Full 12-stage architecture matching the user's system design
export const pipelineStages: PipelineStage[] = [
  {
    id: 1,
    name: 'Image Ingestion',
    description: 'Uploading, resizing & converting to WebP',
    icon: 'cloud-upload',
    duration: 1200,
  },
  {
    id: 2,
    name: 'Preprocessing',
    description: 'Normalizing colors & removing noise (OpenCV)',
    icon: 'tune',
    duration: 1000,
  },
  {
    id: 3,
    name: 'Semantic Segmentation',
    description: 'SAM model: classifying walls, floor, objects',
    icon: 'grid-view',
    duration: 2000,
  },
  {
    id: 4,
    name: 'Depth Estimation',
    description: 'MiDaS / DPT: generating 3D depth map',
    icon: 'layers',
    duration: 1800,
  },
  {
    id: 5,
    name: 'Edge Detection',
    description: 'Extracting corners, boundaries & geometry',
    icon: 'crop-free',
    duration: 1200,
  },
  {
    id: 6,
    name: 'Room Geometry',
    description: 'Plane detection & vanishing point estimation',
    icon: 'square-foot',
    duration: 1500,
  },
  {
    id: 7,
    name: 'De-Clutter Inpainting',
    description: 'Stable Diffusion: removing existing furniture',
    icon: 'auto-fix-high',
    duration: 2500,
  },
  {
    id: 8,
    name: 'Style Generation',
    description: 'SDXL + ControlNet: applying design style',
    icon: 'palette',
    duration: 3000,
  },
  {
    id: 9,
    name: '3D Scene Assembly',
    description: 'Three.js: building interactive 3D model',
    icon: 'view-in-ar',
    duration: 2000,
  },
  {
    id: 10,
    name: 'Product Mapping',
    description: 'Matching furniture to real catalog items',
    icon: 'shopping-bag',
    duration: 1500,
  },
  {
    id: 11,
    name: 'Budget Engine',
    description: 'Calculating cost estimates & alternatives',
    icon: 'payments',
    duration: 1000,
  },
  {
    id: 12,
    name: 'Quality Gate',
    description: 'Final contrast, density & coherence check',
    icon: 'verified',
    duration: 800,
  },
];

export const totalPipelineDuration = pipelineStages.reduce((sum, s) => sum + s.duration, 0);
