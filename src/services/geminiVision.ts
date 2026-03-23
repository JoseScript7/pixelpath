// VISIONA — Gemini Vision Service
// Calls Gemini 2.0 Flash directly from the browser.
// Handles key rotation across 4 API keys for quota resilience.

import { API_CONFIG } from './api/config';

// ── Types ────────────────────────────────────────────────────

export interface RoomData {
  room_type: string;
  confidence: number;
  estimated_dimensions: { width_ft: number; depth_ft: number; height_ft: number };
  furniture_items: Array<{
    name: string;
    category: string;
    position: string;
    color: string;
    material: string;
    approximate_size: string;
  }>;
  architectural_features: {
    windows: Array<{ position: string; size: string }>;
    doors: Array<{ position: string; type: string }>;
    fireplace: boolean;
  };
  floor_material: string;
  wall_color: string;
  dominant_colors: string[];
  style_hints: string[];
  lighting: { type: string; intensity: string };
  clutter_level: string;
}

// ── Gemini Key Rotation ──────────────────────────────────────

function getGeminiKeys(): string[] {
  const allKeysStr = process.env.EXPO_PUBLIC_GEMINI_API_KEYS || '';
  const keys = allKeysStr
    .split(',')
    .map((k: string) => k.trim())
    .filter((k: string) => k.length > 10);

  const primary = API_CONFIG.geminiKey;
  if (primary && !keys.includes(primary)) keys.unshift(primary);
  return keys;
}

let currentKeyIndex = 0;
const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// ── Core Gemini Call with Key Rotation ───────────────────────

export async function callGemini(prompt: string, imageBase64?: string): Promise<string> {
  const keys = getGeminiKeys();
  if (keys.length === 0) throw new Error('No Gemini API keys configured');

  const parts: any[] = [{ text: prompt }];
  if (imageBase64) {
    parts.push({
      inline_data: {
        mime_type: 'image/jpeg',
        data: imageBase64,
      },
    });
  }

  const body = JSON.stringify({
    contents: [{ parts }],
    generationConfig: { temperature: 0.1, maxOutputTokens: 4096 },
  });

  // Try each key, rotating through all available
  for (let attempt = 0; attempt < keys.length; attempt++) {
    const idx = (currentKeyIndex + attempt) % keys.length;
    const key = keys[idx];

    try {
      console.log(`[VISIONA Gemini] Trying key ${idx + 1}/${keys.length}...`);

      const res = await fetch(`${GEMINI_URL}?key=${key}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
      });

      if (res.status === 429) {
        console.warn(`[VISIONA Gemini] Key ${idx + 1} quota exceeded, rotating...`);
        continue;
      }

      if (res.status === 403) {
        console.warn(`[VISIONA Gemini] Key ${idx + 1} forbidden, rotating...`);
        continue;
      }

      if (!res.ok) {
        const errText = await res.text();
        console.error(`[VISIONA Gemini] Error ${res.status}:`, errText.substring(0, 150));
        throw new Error(`Gemini ${res.status}: ${errText.substring(0, 100)}`);
      }

      // Success — update rotation index
      currentKeyIndex = idx;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!text) throw new Error('Gemini returned empty response');

      console.log(`[VISIONA Gemini] ✅ Success with key ${idx + 1}`);
      return text;

    } catch (err: any) {
      if (err.message?.includes('429') || err.message?.includes('quota') || err.message?.includes('403')) {
        continue;
      }
      throw err;
    }
  }

  throw new Error('All Gemini API keys exhausted (429/403). Try again in a minute.');
}

// ── JSON Parsing Helper ─────────────────────────────────────

export function parseGeminiJson(raw: string): any {
  let cleaned = raw.trim();

  // Strip markdown code fences
  if (cleaned.startsWith('```')) {
    const parts = cleaned.split('```');
    cleaned = parts[1] || cleaned;
    if (cleaned.startsWith('json')) cleaned = cleaned.substring(4);
  }
  cleaned = cleaned.replace(/```/g, '').trim();

  return JSON.parse(cleaned);
}

// ── Image Conversion ────────────────────────────────────────

export async function imageUrlToBase64(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const dataUrl = reader.result as string;
        resolve(dataUrl.split(',')[1] || '');
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.error('[VISIONA] imageUrlToBase64 failed:', e);
    return '';
  }
}

export function base64ToDataUrl(b64: string, mime: string = 'image/jpeg'): string {
  return `data:${mime};base64,${b64}`;
}

// ── Room Analysis ───────────────────────────────────────────

export async function analyseRoomWithGemini(imageBase64: string): Promise<RoomData> {
  console.log('[VISIONA Gemini] Analysing room...');

  const prompt = `Analyse this room photo and return ONLY a valid JSON object.
No markdown. No explanation. No comments. Just the raw JSON.

{
  "room_type": "living_room|bedroom|kitchen|bathroom|dining_room|office",
  "confidence": 0.93,
  "estimated_dimensions": { "width_ft": 15, "depth_ft": 12, "height_ft": 9 },
  "furniture_items": [
    { "name": "sofa", "category": "seating", "position": "center", "color": "#8B7355", "material": "fabric", "approximate_size": "large" }
  ],
  "architectural_features": {
    "windows": [{"position": "north_wall", "size": "large"}],
    "doors": [{"position": "east_wall", "type": "single"}],
    "fireplace": false
  },
  "floor_material": "hardwood",
  "wall_color": "#F5F0E8",
  "dominant_colors": ["#F5F0E8", "#8B7355", "#3D4B5C"],
  "style_hints": ["minimal", "neutral"],
  "lighting": { "type": "natural", "intensity": "medium" },
  "clutter_level": "medium"
}`;

  try {
    const raw = await callGemini(prompt, imageBase64);
    const roomData = parseGeminiJson(raw);

    console.log('[VISIONA Gemini] Room type:', roomData.room_type,
      '| Items:', roomData.furniture_items?.length || 0);

    return roomData;

  } catch (parseErr) {
    console.warn('[VISIONA Gemini] JSON parse failed, trying fallback...');

    // Fallback: simple room type detection
    try {
      const fallbackRaw = await callGemini(
        'What type of room is this? Reply with ONLY one word: living_room, bedroom, kitchen, bathroom, dining_room, or office. Nothing else.',
        imageBase64
      );

      const rt = fallbackRaw.trim().toLowerCase().replace(/[^a-z_]/g, '');
      console.log('[VISIONA Gemini] Fallback room type:', rt);

      return {
        room_type: ['living_room', 'bedroom', 'kitchen', 'bathroom', 'dining_room', 'office'].includes(rt)
          ? rt : 'living_room',
        confidence: 0.7,
        estimated_dimensions: { width_ft: 14, depth_ft: 12, height_ft: 9 },
        furniture_items: [],
        architectural_features: { windows: [], doors: [], fireplace: false },
        floor_material: 'hardwood',
        wall_color: '#FFFFFF',
        dominant_colors: ['#F5F0E8'],
        style_hints: ['neutral'],
        lighting: { type: 'natural', intensity: 'medium' },
        clutter_level: 'medium',
      };
    } catch (fallbackErr) {
      console.error('[VISIONA Gemini] Both attempts failed:', fallbackErr);
      throw fallbackErr;
    }
  }
}

// ── Style Scoring for a Specific Room ───────────────────────

export async function scoreStylesWithGemini(
  imageBase64: string,
  roomData: RoomData
): Promise<any[]> {
  console.log('[VISIONA Gemini] Scoring styles for', roomData.room_type);

  const dim = roomData.estimated_dimensions || {};
  const roomContext = `Room: ${roomData.room_type?.replace('_', ' ')}
Size: ${dim.width_ft || 14}ft × ${dim.depth_ft || 12}ft, ceiling ${dim.height_ft || 9}ft
Floor: ${roomData.floor_material || 'unknown'}
Walls: ${roomData.wall_color || 'white'}
Light: ${roomData.lighting?.type || 'natural'} ${roomData.lighting?.intensity || 'medium'}
Furniture: ${(roomData.furniture_items || []).map((f: any) => f.name).join(', ') || 'various'}
Style hints: ${(roomData.style_hints || []).join(', ')}`;

  const prompt = `You are an expert interior designer AI.
Based on this room photo and analysis, score these 5 design styles from 0 to 100.

Room context:
${roomContext}

CRITICAL RULES:
- Scores must GENUINELY VARY based on this room's proportions, light and architecture
- Best fit: 85-96. Worst fit: 25-50. DO NOT give similar scores to all styles.
- key_decisions must reference THIS room's actual dimensions and features
- Do NOT use generic advice

Return ONLY valid JSON, no markdown:
{
  "styles": [
    {
      "id": "scandinavian",
      "name": "Scandinavian",
      "confidence_percent": 92,
      "key_decisions": ["specific to this room dimensions", "specific to this lighting", "specific to this architecture"],
      "palette": ["#F5F0E8", "#D4C5A9", "#4A7C6F", "#3D4B5C", "#FFFFFF"]
    },
    {
      "id": "minimalist",
      "name": "Minimalist",
      "confidence_percent": 88,
      "key_decisions": ["d1", "d2", "d3"],
      "palette": ["#ffffff", "#e0e0e0", "#333333", "#f5f5f5", "#999999"]
    },
    {
      "id": "mid_century",
      "name": "Mid-Century Modern",
      "confidence_percent": 65,
      "key_decisions": ["d1", "d2", "d3"],
      "palette": ["#d4a574", "#2e6b62", "#c17817", "#3d2914", "#e8d4b8"]
    },
    {
      "id": "bohemian",
      "name": "Boho Chic",
      "confidence_percent": 42,
      "key_decisions": ["d1", "d2", "d3"],
      "palette": ["#d2691e", "#deb887", "#8fbc8f", "#f5deb3", "#cd853f"]
    },
    {
      "id": "industrial",
      "name": "Industrial",
      "confidence_percent": 35,
      "key_decisions": ["d1", "d2", "d3"],
      "palette": ["#4a4a4a", "#8b4513", "#cd853f", "#2f2f2f", "#696969"]
    }
  ]
}`;

  const raw = await callGemini(prompt, imageBase64);
  const data = parseGeminiJson(raw);
  const styles = data.styles || [];

  // Sort by confidence descending
  styles.sort((a: any, b: any) => (b.confidence_percent || 0) - (a.confidence_percent || 0));

  console.log('[VISIONA Gemini] Style scores:',
    styles.map((s: any) => `${s.name}=${s.confidence_percent}%`).join(', '));

  return styles;
}

// ── NLP Instruction Translation ─────────────────────────────

export async function translateDesignInstruction(
  instruction: string,
  roomType: string = 'living_room',
  currentStyle: string = 'modern',
): Promise<string> {
  const prompt = `You are an interior design AI.
Room is a ${roomType.replace('_', ' ')} in ${currentStyle} style.
User says: "${instruction}"
Convert this to a Stable Diffusion img2img prompt that applies the user's request.
Keep the same style and room architecture.
Return ONLY the prompt text, under 60 words.`;

  return await callGemini(prompt);
}
