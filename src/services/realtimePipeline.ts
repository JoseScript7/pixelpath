// VISIONA — Real-Time Pipeline Orchestrator
// Calls Gemini Vision + Replicate directly from the browser.
// No backend. No Redis. No Celery. No WebSocket. Just real API calls.
//
// Architecture:
// Photo → Gemini Analysis → [Declutter + Style Inference] in parallel
// Each step dispatches progress to Zustand store → UI auto-updates
//

import { API_CONFIG } from './api/config';
import { useStore } from '../store/store';
import {
  analyseRoomWithGemini,
  scoreStylesWithGemini,
  imageUrlToBase64,
  base64ToDataUrl,
  callGemini,
  parseGeminiJson,
  RoomData,
} from './geminiVision';

// ── Replicate Helper (via CORS proxy) ────────────────────────

async function callReplicate(
  modelVersion: string,
  input: Record<string, any>,
  onProgress?: (pct: number, msg: string) => void,
): Promise<any> {
  const proxy = API_CONFIG.corsProxy;
  const token = API_CONFIG.replicateKey;

  if (!token) throw new Error('No Replicate API key');

  console.log('[VISIONA Replicate] Creating prediction...');

  // Create prediction
  const createRes = await fetch(`${proxy}/replicate/predictions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Token ${token}`,
    },
    body: JSON.stringify({ version: modelVersion, input }),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Replicate create failed (${createRes.status}): ${err.substring(0, 150)}`);
  }

  let prediction = await createRes.json();
  console.log(`[VISIONA Replicate] Prediction ${prediction.id} created, status: ${prediction.status}`);

  // Poll until complete (max 120s)
  const startTime = Date.now();
  const deadline = startTime + 120_000;
  let pollCount = 0;

  while (prediction.status !== 'succeeded' && prediction.status !== 'failed' && prediction.status !== 'canceled') {
    if (Date.now() > deadline) throw new Error('Replicate timeout (120s)');

    await new Promise((r) => setTimeout(r, 2000));
    pollCount++;

    // Report progress
    const elapsed = Date.now() - startTime;
    const fakePct = Math.min(85, 20 + pollCount * 10);
    const msgs = [
      'Removing furniture with AI...',
      'AI is filling empty space...',
      'Refining walls and floor...',
      'Almost done...',
    ];
    if (onProgress) {
      onProgress(fakePct, msgs[Math.min(pollCount - 1, msgs.length - 1)]);
    }

    const pollRes = await fetch(`${proxy}/replicate/predictions/${prediction.id}`, {
      headers: { 'Authorization': `Token ${token}` },
    });
    prediction = await pollRes.json();
    console.log(`[VISIONA Replicate] Poll #${pollCount}: ${prediction.status}`);
  }

  if (prediction.status === 'failed') {
    throw new Error(`Replicate failed: ${prediction.error || 'unknown error'}`);
  }

  console.log('[VISIONA Replicate] ✅ Prediction complete');
  return prediction.output;
}


// ============================================================
// STAGE 1 — GEMINI ANALYSIS
// Reads the actual uploaded photo with Gemini Vision
// ============================================================

export async function runGeminiAnalysis(imageUrl: string): Promise<RoomData> {
  const store = useStore.getState();

  store.updatePipelineStage('segmentation', 'loading', 10, 'Gemini AI is reading your room...');

  const b64 = await imageUrlToBase64(imageUrl);
  if (!b64) throw new Error('Could not convert image');

  store.updatePipelineStage('segmentation', 'loading', 30, 'Identifying furniture and room structure...');

  const roomData = await analyseRoomWithGemini(b64);

  // Update store with real segmentation data
  store.setSegmentation({
    roomType: roomData.room_type || 'living_room',
    confidence: roomData.confidence || 0.9,
    objectsMasked: roomData.furniture_items?.length || 0,
    dimensions: {
      width_ft: roomData.estimated_dimensions?.width_ft || 14,
      depth_ft: roomData.estimated_dimensions?.depth_ft || 12,
      height_ft: roomData.estimated_dimensions?.height_ft || 9,
    },
    palette: roomData.dominant_colors || ['#F5F0E8', '#8B7355', '#3D4B5C'],
  });

  store.updatePipelineStage('segmentation', 'complete', 100, 'Room analysed by Gemini AI');

  return roomData;
}


// ============================================================
// STAGE 2 — DE-CLUTTER
// Removes furniture from the actual photo using Replicate
// The result URL is what goes on the RIGHT side of the slider
// ============================================================

export async function runDeclutter(imageUrl: string, roomData: RoomData | null): Promise<string> {
  const store = useStore.getState();

  store.updatePipelineStage('declutter', 'loading', 10, 'Preparing to remove furniture...');
  store.setDeclutterJobStatus('loading');

  const furnitureNames = roomData?.furniture_items
    ? roomData.furniture_items.map((f: any) => f.name).join(', ')
    : 'all furniture';

  store.updatePipelineStage('declutter', 'loading', 20, `Removing: ${furnitureNames}...`);

  const startMs = Date.now();

  // Try Method 1: Replicate LaMa Inpainting (best for object removal)
  try {
    console.log('[VISIONA Declutter] Method 1: Replicate LaMa...');

    const output = await callReplicate(
      'fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003', // advimman/lama
      { image: imageUrl },
      (pct: number, msg: string) => {
        store.updatePipelineStage('declutter', 'loading', pct, msg);
      },
    );

    const url = typeof output === 'string' ? output : output?.[0] || output;
    if (url) return finishDeclutter(url, roomData, Date.now() - startMs);

  } catch (err: any) {
    console.warn('[VISIONA Declutter] LaMa failed:', err.message);
  }

  // Try Method 2: Replicate SDXL img2img to generate empty room
  try {
    console.log('[VISIONA Declutter] Method 2: SDXL img2img empty room...');
    store.updatePipelineStage('declutter', 'loading', 40, 'Trying alternate AI method...');

    const b64 = await imageUrlToBase64(imageUrl);
    const rt = roomData?.room_type?.replace('_', ' ') || 'room';
    const floor = roomData?.floor_material || 'hardwood floor';
    const wallColor = roomData?.wall_color || 'white';

    const prompt = `empty ${rt}, completely empty room, no furniture, no objects, ` +
      `${floor}, ${wallColor} walls, clean minimal space, ` +
      `photorealistic interior photography, natural lighting, 8k`;

    const output = await callReplicate(
      '39ed52f2319f9bc3c3b53a89eb63b1a8c1e6aab64a8f5b0e54c5ced88d0e3fe4', // stability-ai/sdxl
      {
        image: base64ToDataUrl(b64),
        prompt,
        negative_prompt: 'furniture, sofa, chair, table, bed, desk, lamp, rug, people, objects, clutter',
        prompt_strength: 0.65,
        num_inference_steps: 25,
        guidance_scale: 7.5,
      },
      (pct: number, msg: string) => {
        store.updatePipelineStage('declutter', 'loading', pct, msg);
      },
    );

    const url = typeof output === 'string' ? output : (Array.isArray(output) ? output[0] : null);
    if (url) return finishDeclutter(url, roomData, Date.now() - startMs);

  } catch (err: any) {
    console.warn('[VISIONA Declutter] SDXL method failed:', err.message);
  }

  // Try Method 3: Fal.ai
  try {
    console.log('[VISIONA Declutter] Method 3: Fal.ai...');
    store.updatePipelineStage('declutter', 'loading', 60, 'Trying Fal.ai service...');

    const res = await fetch('https://queue.fal.run/fal-ai/fast-sdxl', {
      method: 'POST',
      headers: {
        'Authorization': `Key ${API_CONFIG.falKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image_url: imageUrl,
        prompt: 'empty room, no furniture, clean minimalist space, photorealistic, 8k',
        negative_prompt: 'furniture, objects, people, clutter',
        strength: 0.65,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      const url = data?.images?.[0]?.url || data?.image?.url;
      if (url) return finishDeclutter(url, roomData, Date.now() - startMs);
    }
  } catch (err: any) {
    console.warn('[VISIONA Declutter] Fal.ai failed:', err.message);
  }

  // All methods failed
  store.updatePipelineStage('declutter', 'error', 0, 'De-clutter failed — all AI services unavailable');
  store.setDeclutterJobStatus('error');
  throw new Error('All de-clutter methods failed');
}

function finishDeclutter(url: string, roomData: RoomData | null, elapsedMs: number): string {
  const store = useStore.getState();

  store.setDeclutterResult(url, {
    objectsMasked: roomData?.furniture_items?.length || 0,
    confidence: roomData?.confidence || 0.9,
    inpaintMs: elapsedMs,
  });
  store.updatePipelineStage('declutter', 'complete', 100, 'Room de-cluttered with AI');

  console.log(`[VISIONA Declutter] ✅ Complete in ${(elapsedMs / 1000).toFixed(1)}s:`, url);
  return url;
}


// ============================================================
// STAGE 3 — STYLE INFERENCE
// Gemini scores 5 design styles against THIS specific room
// Different confidence % for every uploaded photo
// ============================================================

const STYLE_PREVIEWS: Record<string, string> = {
  scandinavian: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=90&auto=format&fit=crop',
  minimalist: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&q=90&auto=format&fit=crop',
  mid_century: 'https://images.unsplash.com/photo-1540518614846-7eded433c457?w=600&q=90&auto=format&fit=crop',
  bohemian: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600&q=90&auto=format&fit=crop',
  industrial: 'https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=600&q=90&auto=format&fit=crop',
  modern: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=90&auto=format&fit=crop',
  japandi: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=600&q=90&auto=format&fit=crop',
  traditional: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=600&q=90&auto=format&fit=crop',
};

export async function runStyleInference(imageUrl: string, roomData: RoomData | null): Promise<void> {
  const store = useStore.getState();

  store.updatePipelineStage('style_inference', 'loading', 15, 'AI matching styles to your room...');

  try {
    const b64 = await imageUrlToBase64(imageUrl);

    store.updatePipelineStage('style_inference', 'loading', 40, 'Scoring style compatibility...');

    // Use Gemini to score styles for THIS room
    const rawStyles = roomData
      ? await scoreStylesWithGemini(b64, roomData)
      : [];

    store.updatePipelineStage('style_inference', 'loading', 85, 'Preparing recommendations...');

    // Map to store format + add preview URLs
    const styles = rawStyles.map((s: any) => ({
      id: s.id,
      name: s.name,
      confidence: s.confidence_percent || 0,
      previewUrl: STYLE_PREVIEWS[s.id] || STYLE_PREVIEWS.modern,
      palette: s.palette || ['#F5F0E8', '#D4C5A9', '#4A7C6F', '#3D4B5C'],
      keyDecisions: s.key_decisions || [],
    }));

    store.setStyleRecommendations(styles);
    store.updatePipelineStage('style_inference', 'complete', 100, 'Styles scored for YOUR room');

  } catch (err: any) {
    console.error('[VISIONA Style] Gemini scoring failed:', err.message);

    // Fallback: show styles with no confidence (user's mockStyles.ts has 0s)
    store.updatePipelineStage('style_inference', 'error', 0, 'Style scoring failed — showing defaults');
    // Don't throw — let the pipeline continue
  }
}


// ============================================================
// STAGE 4 — STYLED RENDER (ControlNet)
// ============================================================

export async function runStyledRender(
  imageUrl: string,
  styleId: string,
  styleName: string,
  timeOfDay: string,
  roomData: any,
): Promise<string> {
  const store = useStore.getState();

  store.setRenderJobStatus('loading');
  store.setRenderProgress(10);

  const lighting: Record<string, string> = {
    morning: 'soft morning light, cool diffuse sunlight',
    afternoon: 'bright afternoon sunlight, warm natural light',
    sunset: 'warm golden sunset light, amber tones',
    night: 'cosy evening, warm artificial lighting',
  };

  const style = store.styleRecommendations.find((s) => s.id === styleId);
  const decisions = style?.keyDecisions?.join(', ') || '';

  const prompt = `${styleName} interior design ${(roomData?.room_type || 'living_room').replace('_', ' ')}, ` +
    `${decisions}, ${lighting[timeOfDay] || lighting.afternoon}, ` +
    `photorealistic interior photography, 8k, sharp details, architectural digest`;

  store.setRenderProgress(20);

  try {
    const output = await callReplicate(
      '854e8727697a057c525cdb45ab037f64ecca770a1769cc52287c2e56472a247b', // controlnet-hough
      {
        image: imageUrl,
        prompt,
        negative_prompt: 'ugly, blurry, distorted, cartoon, painting, oversaturated',
        num_inference_steps: 30,
        guidance_scale: 7.5,
        image_resolution: 768,
      },
      (pct: number, _msg: string) => {
        store.setRenderProgress(Math.min(95, 20 + pct));
      },
    );

    const renderUrl = typeof output === 'string' ? output : output?.[0] || '';
    store.setRenderUrl(renderUrl);
    store.setRenderProgress(100);

    console.log('[VISIONA Render] ✅ Complete:', renderUrl);
    return renderUrl;

  } catch (err: any) {
    console.error('[VISIONA Render] Failed:', err.message);
    store.setRenderJobStatus('error');
    throw err;
  }
}


// ============================================================
// MASTER ORCHESTRATOR
// Called from websocket.ts — runs the entire pipeline
// ============================================================

export async function startPipeline(imageUrl: string): Promise<void> {
  const store = useStore.getState();
  console.log('[VISIONA] 🚀 Starting REAL AI pipeline');
  console.log('[VISIONA] Image:', imageUrl.substring(0, 80));

  let roomData: RoomData | null = null;

  // Stage 1: Gemini Analysis (try but don't block on failure)
  try {
    roomData = await runGeminiAnalysis(imageUrl);
  } catch (err: any) {
    console.error('[VISIONA] Gemini analysis failed:', err.message);
    store.updatePipelineStage('segmentation', 'error', 0, 'Gemini analysis failed — continuing...');
    // Continue anyway — de-clutter works without Gemini
  }

  // Stage 2 + 3: De-clutter + Style Inference in PARALLEL
  const results = await Promise.allSettled([
    runDeclutter(imageUrl, roomData),
    runStyleInference(imageUrl, roomData),
  ]);

  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      const stage = i === 0 ? 'De-clutter' : 'Style inference';
      console.error(`[VISIONA] ${stage} failed:`, r.reason?.message);
    }
  });

  console.log('[VISIONA] Pipeline complete ✅');
}
