export const API_CONFIG = {
  // Backend endpoints
  backendUrl: process.env.EXPO_PUBLIC_BACKEND_URL || 'http://localhost:8000',
  wsUrl: process.env.EXPO_PUBLIC_WS_URL || 'ws://localhost:8000/ws',

  // CORS Proxy for Replicate (run: node cors-proxy.js)
  corsProxy: process.env.EXPO_PUBLIC_CORS_PROXY || 'http://localhost:3333',

  // Gemini Vision — Room analysis + style scoring
  geminiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY || '',
  geminiUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent',

  // Replicate — SDXL img2img, ControlNet, LaMa inpainting
  replicateKey: process.env.EXPO_PUBLIC_REPLICATE_API_KEY || '',
  // Fal.ai — Fast SDXL generation, inpainting
  falKey: process.env.EXPO_PUBLIC_FAL_KEY || '',
  // HuggingFace — Depth estimation, segmentation
  huggingFaceToken: process.env.EXPO_PUBLIC_HF_TOKEN || '',
  // Rainforest — Amazon product search
  rainforestKey: process.env.EXPO_PUBLIC_RAINFOREST_API_KEY || '',
  // Free endpoints
  overpassUrl: 'https://overpass-api.de/api/interpreter',

  // Backward compat aliases
  REPLICATE: process.env.EXPO_PUBLIC_REPLICATE_API_KEY || '',
  FAL: process.env.EXPO_PUBLIC_FAL_KEY || '',
  HUGGING_FACE: process.env.EXPO_PUBLIC_HF_TOKEN || '',
  RAINFOREST: process.env.EXPO_PUBLIC_RAINFOREST_API_KEY || '',
  OVERPASS: 'https://overpass-api.de/api/interpreter',
  RECRAFT: 'https://external.api.recraft.ai/v1/images/generations',
};
