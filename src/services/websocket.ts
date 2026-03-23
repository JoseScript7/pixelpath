// VISIONA — Pipeline Connector
// Calls the real-time pipeline directly. No WebSocket. No mock.
// Mock emitter is last-resort fallback ONLY if all APIs fail.

import { useStore } from '../store/store';
import { startMockPipeline, startMockRenderPipeline, WSEvent } from './mockEmitter';
import { startPipeline, runStyledRender } from './realtimePipeline';
import { API_CONFIG } from './api/config';
import { mockFurniture } from '../data/mockFurniture';

// ── Mock event handler (used only for fallback) ──

function handleMockEvent(event: WSEvent) {
  const store = useStore.getState();

  switch (event.stage) {
    case 'segmentation':
      if (event.event === 'job.progress') {
        store.updatePipelineStage('segmentation', 'loading', event.progress_percent || 0, event.message || '');
      } else if (event.event === 'job.complete' && event.result) {
        store.setSegmentation({
          roomType: event.result.room_type,
          confidence: event.result.confidence,
          objectsMasked: event.result.objects_masked,
          dimensions: event.result.dimensions_estimate,
          palette: event.result.dominant_palette,
          svg: event.result.svg,
        });
        store.updatePipelineStage('segmentation', 'complete', 100, 'Boundaries detected');
      }
      break;
    case 'declutter':
      if (event.event === 'job.progress') {
        store.updatePipelineStage('declutter', 'loading', event.progress_percent || 0, event.message || '');
      } else if (event.event === 'job.complete' && event.result) {
        store.setDeclutterResult(event.result.decluttered_image_url, {
          objectsMasked: event.result.objects_masked,
          confidence: event.result.confidence,
          inpaintMs: event.result.inpaint_ms,
        });
        store.updatePipelineStage('declutter', 'complete', 100, 'Room de-cluttered');
      }
      break;
    case 'style_inference':
      if (event.event === 'job.progress') {
        store.updatePipelineStage('style_inference', 'loading', event.progress_percent || 0, event.message || '');
      } else if (event.event === 'job.complete' && event.result) {
        const styles = event.result.styles.map((s: any) => ({
          id: s.id, name: s.name,
          confidence: s.confidence_percent || s.confidencePercent,
          previewUrl: s.preview_url || s.previewUrl,
          palette: s.palette,
          keyDecisions: s.key_decisions || s.keyDecisions,
        }));
        store.setStyleRecommendations(styles);
        store.updatePipelineStage('style_inference', 'complete', 100, 'Styles recommended');
      }
      break;
    case 'render':
      if (event.event === 'job.progress') {
        store.setRenderProgress(event.progress_percent || 0);
        store.setRenderJobStatus('loading');
      } else if (event.event === 'job.complete' && event.result) {
        store.setRenderUrl(event.result.render_url);
        store.setRenderProgress(100);
      }
      break;
    case 'asset_matching':
      if (event.event === 'job.complete' && event.result) {
        const items = event.result.items.map((i: any) => ({
          id: i.id, name: i.name, category: 'Furniture',
          priceInr: Math.round(i.price_paise / 100),
          retailer: i.retailer, imageUrl: i.image_url || '', productUrl: i.product_url || '#',
        }));
        store.setSceneItems(items);
      }
      break;
    case 'scene_assembly':
      if (event.event === 'job.complete' && event.result) {
        store.setSceneGraph(event.result.scene_graph);
      }
      break;
    case 'gaussian_splat':
      if (event.event === 'job.progress') {
        store.setSplatProgress(event.progress_percent || 0);
      } else if (event.event === 'job.complete' && event.result) {
        store.setSplatViewerUrl(event.result.splat_viewer_url);
        store.setSplatProgress(100);
      }
      break;
  }
}

// ============================================================
// UPLOAD PIPELINE — The main entry point
// Calls real Gemini + Replicate pipeline directly.
// Falls back to mock ONLY if everything fails.
// ============================================================

let mockCleanup: (() => void) | null = null;

export function connectUploadPipeline(uploadId: string): () => void {
  if (mockCleanup) { mockCleanup(); mockCleanup = null; }

  const store = useStore.getState();
  const imageUri = store.originalImageUrl;

  if (!imageUri) return () => {};

  // Check if we have at least one API key
  const hasGemini = !!API_CONFIG.geminiKey || !!(process.env.EXPO_PUBLIC_GEMINI_API_KEYS);
  const hasReplicate = !!API_CONFIG.replicateKey;

  if (hasGemini || hasReplicate) {
    // ── REAL PIPELINE — Gemini + Replicate directly ──
    console.log('[VISIONA] 🚀 Starting REAL pipeline (no mock, no backend)');

    startPipeline(imageUri).catch((err) => {
      console.error('[VISIONA] ❌ Real pipeline failed completely:', err.message);
      console.warn('[VISIONA] Falling back to mock pipeline (last resort)');
      mockCleanup = startMockPipeline(uploadId, handleMockEvent);
    });

  } else {
    // ── MOCK FALLBACK (no API keys at all) ──
    console.warn('[VISIONA] ⚠️ No API keys configured — using mock pipeline');
    mockCleanup = startMockPipeline(uploadId, handleMockEvent);
  }

  return () => {
    if (mockCleanup) { mockCleanup(); mockCleanup = null; }
  };
}

// ============================================================
// RENDER PIPELINE
// ============================================================

export function connectRenderPipeline(styleId: string, timeOfDay: string): () => void {
  const store = useStore.getState();
  const imageUrl = store.declutteredImageUrl || store.originalImageUrl;

  if (!imageUrl) {
    return startMockRenderPipeline(styleId, timeOfDay, handleMockEvent);
  }

  const hasReplicate = !!API_CONFIG.replicateKey;
  const style = store.styleRecommendations.find((s) => s.id === styleId);
  const styleName = style?.name || styleId;

  if (hasReplicate) {
    console.log('[VISIONA] 🎨 Starting REAL render:', styleName, timeOfDay);

    const seg = store.segmentation;
    const roomData = seg ? { room_type: seg.roomType, estimated_dimensions: seg.dimensions } : {};

    runStyledRender(imageUrl, styleId, styleName, timeOfDay, roomData)
      .then(() => {
        // Fire mock asset matching (no product DB yet)
        setTimeout(() => {
          handleMockEvent({
            event: 'job.complete', stage: 'asset_matching',
            result: {
              items: mockFurniture.slice(0, 4).map((f) => ({
                id: f.id, name: f.name, retailer: f.retailer,
                price_paise: f.priceInr * 100,
                image_url: f.image, product_url: f.productUrl,
              })),
            },
          });
        }, 2000);
      })
      .catch((err) => {
        console.error('[VISIONA] Real render failed:', err.message);
        startMockRenderPipeline(styleId, timeOfDay, handleMockEvent);
      });

  } else {
    return startMockRenderPipeline(styleId, timeOfDay, handleMockEvent);
  }

  return () => {};
}
