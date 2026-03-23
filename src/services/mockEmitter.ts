// VISIONA — Mock WebSocket Event Emitter
// Fires events at the EXACT timings from the architecture spec.
// Replace with real `new WebSocket(url)` when backend exists.

import { mockFurniture } from '../data/mockFurniture';
import { DECLUTTER_PAIRS } from '../data/images';

export interface WSEvent {
  event: 'job.progress' | 'job.complete' | 'job.error';
  stage: string;
  progress_percent?: number;
  message?: string;
  result?: Record<string, any>;
}

type WSHandler = (event: WSEvent) => void;

/**
 * Starts the mock pipeline — fires events matching real backend timings.
 * Returns a cleanup function to cancel all pending timers.
 */
export function startMockPipeline(uploadId: string, onEvent: WSHandler): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];

  const fire = (delay: number, event: WSEvent) => {
    timers.push(setTimeout(() => onEvent(event), delay));
  };

  // ── STAGE 1: Segmentation (~2s) ────────────────────────
  fire(500, {
    event: 'job.progress',
    stage: 'segmentation',
    progress_percent: 30,
    message: 'Detecting room boundaries...',
  });

  fire(1200, {
    event: 'job.progress',
    stage: 'segmentation',
    progress_percent: 70,
    message: 'Classifying surfaces...',
  });

  fire(2000, {
    event: 'job.complete',
    stage: 'segmentation',
    result: {
      room_type: 'living_room',
      confidence: 0.91,
      objects_masked: Math.floor(Math.random() * 4) + 4,  // 4-7
      dimensions_estimate: { width_ft: 18, depth_ft: 14, height_ft: 9 },
      dominant_palette: ['#F5F0E8', '#8B7355', '#3D4B5C', '#A8967A', '#E8DDD0'],
    },
  });

  // ── STAGE 2: De-clutter (~8s) ──────────────────────────
  fire(3000, {
    event: 'job.progress',
    stage: 'declutter',
    progress_percent: 20,
    message: 'LaMa inpainting furniture regions...',
  });

  fire(5000, {
    event: 'job.progress',
    stage: 'declutter',
    progress_percent: 60,
    message: 'SDXL refining seams...',
  });

  fire(7000, {
    event: 'job.progress',
    stage: 'declutter',
    progress_percent: 90,
    message: 'Final quality check...',
  });

  fire(8000, {
    event: 'job.complete',
    stage: 'declutter',
    result: {
      decluttered_image_url: DECLUTTER_PAIRS[0].decluttered,
      objects_masked: Math.floor(Math.random() * 4) + 4,
      confidence: parseFloat((0.88 + Math.random() * 0.10).toFixed(3)),
      inpaint_ms: Math.floor(7000 + Math.random() * 2000),
    },
  });

  // ── STAGE 3: Style Inference (~4s, parallel to declutter) ──
  fire(3500, {
    event: 'job.progress',
    stage: 'style_inference',
    progress_percent: 50,
    message: 'CLIP embedding room features...',
  });

  fire(4000, {
    event: 'job.complete',
    stage: 'style_inference',
    result: {
      styles: [
        {
          id: 'scandinavian',
          name: 'Scandinavian',
          confidence_percent: Math.floor(85 + Math.random() * 14),
          preview_url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=90&auto=format&fit=crop',
          palette: ['#F5F0E8', '#D4C5A9', '#4A7C6F', '#3D4B5C'],
          key_decisions: [
            'White oak flooring with matte finish',
            'Neutral palette: ivory, fog gray, warm white',
            'Low-profile furniture with tapered legs',
          ],
        },
        {
          id: 'minimalist',
          name: 'Minimalist',
          confidence_percent: Math.floor(85 + Math.random() * 14),
          preview_url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=90&auto=format&fit=crop',
          palette: ['#ffffff', '#e0e0e0', '#333333', '#f5f5f5'],
          key_decisions: [
            'Monochromatic white and gray palette',
            'Hidden storage, no visible clutter',
            'Single statement art piece per wall',
          ],
        },
        {
          id: 'midcentury',
          name: 'Mid-Century Modern',
          confidence_percent: Math.floor(85 + Math.random() * 14),
          preview_url: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=90&auto=format&fit=crop',
          palette: ['#d4a574', '#2e6b62', '#c17817', '#3d2914'],
          key_decisions: [
            'Walnut wood accents with brass hardware',
            'Warm tones: mustard, teal, burnt orange',
            'Iconic statement furniture pieces',
          ],
        },
        {
          id: 'boho',
          name: 'Boho Chic',
          confidence_percent: Math.floor(85 + Math.random() * 14),
          preview_url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&q=90&auto=format&fit=crop',
          palette: ['#d2691e', '#deb887', '#8fbc8f', '#f5deb3'],
          key_decisions: [
            'Layered textiles: jute, macramé, linen',
            'Earth tones with pops of terracotta',
            'Rattan and cane furniture accents',
          ],
        },
        {
          id: 'industrial',
          name: 'Industrial',
          confidence_percent: Math.floor(85 + Math.random() * 14),
          preview_url: 'https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=600&q=90&auto=format&fit=crop',
          palette: ['#4a4a4a', '#8b4513', '#cd853f', '#2f2f2f'],
          key_decisions: [
            'Exposed brick and concrete textures',
            'Metal pipe shelving and Edison bulbs',
            'Distressed leather and aged wood',
          ],
        },
      ],
    },
  });

  // Cleanup
  return () => timers.forEach(clearTimeout);
}

/**
 * Starts the render pipeline after user selects a style.
 * Separate from the upload pipeline — fires at different timings.
 */
export function startMockRenderPipeline(
  styleId: string,
  timeOfDay: string,
  onEvent: WSHandler,
): () => void {
  const timers: ReturnType<typeof setTimeout>[] = [];
  const fire = (delay: number, event: WSEvent) => {
    timers.push(setTimeout(() => onEvent(event), delay));
  };

  // ── STAGE 4: Full style render (~45s compressed to ~12s for demo) ──
  fire(2000, {
    event: 'job.progress', stage: 'render', progress_percent: 23,
    message: 'ControlNet processing boundaries...',
  });
  fire(5000, {
    event: 'job.progress', stage: 'render', progress_percent: 61,
    message: 'Diffusion model running...',
  });
  fire(8000, {
    event: 'job.progress', stage: 'render', progress_percent: 89,
    message: 'Upscaling to full resolution...',
  });
  fire(10000, {
    event: 'job.complete', stage: 'render',
    result: {
      render_url: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=90&auto=format&fit=crop',
      quality_score: 88.4,
      auto_fix_applied: false,
    },
  });

  // ── STAGE 5: Asset matching (~12s, parallel to render) ──
  fire(11000, {
    event: 'job.complete', stage: 'asset_matching',
    result: {
      total_paise: mockFurniture.slice(0, 4).reduce((s, f) => s + f.priceInr * 100, 0),
      items: mockFurniture.slice(0, 4).map((f) => ({
        id: f.id, name: f.name,
        retailer: f.retailer.toLowerCase().replace(' ', '_'),
        price_paise: f.priceInr * 100,
        match_score: f.matchScore,
        product_url: f.productUrl,
        image_url: f.image,
      })),
    },
  });

  // ── STAGE 6: 3D Scene Assembly (~15s) ──
  fire(14000, {
    event: 'job.complete', stage: 'scene_assembly',
    result: {
      scene_graph: {
        camera: { position: [0, 1.7, 4] },
        lights: [
          { type: 'ambient', intensity: 0.6 },
          { type: 'directional', position: [2, 4, 2], intensity: 0.8 },
        ],
        objects: mockFurniture.slice(0, 4).map((f, i) => ({
          id: f.id,
          name: f.name,
          model_url: `https://cdn.visiona.app/glb/${f.id}.glb`,
          position: [i * 1.5 - 2, 0, -1.5],
          rotation: [0, 0, 0],
          scale: [1, 1, 1],
          price_inr: f.priceInr,
          retailer: f.retailer,
        })),
      },
    },
  });

  // ── STAGE 7: Gaussian Splatting (~22s background) ──
  fire(16000, {
    event: 'job.progress', stage: 'gaussian_splat', progress_percent: 40,
    message: 'Building splat from render...',
  });
  fire(20000, {
    event: 'job.progress', stage: 'gaussian_splat', progress_percent: 80,
    message: 'Optimizing viewer...',
  });
  fire(22000, {
    event: 'job.complete', stage: 'gaussian_splat',
    result: {
      splat_viewer_url: 'https://lumalabs.ai/embed/demo-visiona',
      processing_time_ms: 31000,
    },
  });

  return () => timers.forEach(clearTimeout);
}
