import { API_CONFIG } from './config';

// 1. HuggingFace: DepthAnything V2 for 3D Depth Map
// LIMIT: 1000 requests / day
export async function generateDepthMap(imageUrl: string) {
  if (!API_CONFIG.HUGGING_FACE) {
    console.warn('HF token missing, returning null depth map');
    return null;
  }

  try {
    const response = await fetch(
      "https://api-inference.huggingface.co/models/depth-anything/Depth-Anything-V2-Small-hf",
      {
        headers: { 
          Authorization: `Bearer ${API_CONFIG.HUGGING_FACE}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({ inputs: imageUrl }),
      }
    );

    if (!response.ok) throw new Error('Depth map generation failed');
    
    // Returns a blob (image/jpeg) of the depth map
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Vision API Error (Depth Map):", error);
    return null;
  }
}

// 2. Immersive Web (WebXR) is accessed via browser native navigator.xr
// This utility just checks support for the "Free AR Placement" mentioned by the user
export async function checkWebXRSupport() {
  if (typeof navigator !== 'undefined' && 'xr' in navigator) {
    try {
      const isSupported = await (navigator as any).xr.isSessionSupported('immersive-ar');
      return isSupported;
    } catch (e) {
      return false;
    }
  }
  return false;
}
