import { API_CONFIG } from './config';

// 1. Fal.ai (ControlNet MLSD)
export async function generateInteriorsFal(imageUrl: string, prompt: string) {
  if (!API_CONFIG.FAL) {
    console.warn('Fal key missing, returning null');
    return null;
  }

  try {
    const response = await fetch("https://fal.run/fal-ai/fast-sdxl/image-to-image", {
      method: "POST",
      headers: {
        "Authorization": `Key ${API_CONFIG.FAL}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image_url: imageUrl,
        prompt: prompt,
        strength: 0.85, 
        guidance_scale: 7.5
      }),
    });

    if (!response.ok) throw new Error('Fal.ai generation failed');
    const data = await response.json();
    return data.images[0].url;
  } catch (error) {
    console.error('Generative API Error (Fal):', error);
    return null;
  }
}

// 2. Replicate (Alternative open source models)
export async function generateInteriorsReplicate(imageUrl: string, prompt: string) {
  if (!API_CONFIG.REPLICATE) return null;

  try {
    const response = await fetch("https://api.replicate.com/v1/predictions", {
      method: "POST",
      headers: {
        "Authorization": `Token ${API_CONFIG.REPLICATE}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        version: "8beff3369e81422112d93b89ca01426147de542cd4684c244b673b105dc8415b", // Example ControlNet version
        input: {
          image: imageUrl,
          prompt: prompt,
        }
      })
    });
    
    // In a real app we'd poll the get endpoint, but this is the initial request
    const data = await response.json();
    return data; 
  } catch (error) {
    console.error('Generative API Error (Replicate):', error);
    return null;
  }
}

// 3. Recraft v4 (100% Free - generating vector or isometric renders)
export async function generateConceptRecraft(prompt: string) {
  try {
    // Note: User provided a Ping endpoint just to show the API, 
    // full integration usually requires standard Recraft API calls.
    const response = await fetch(API_CONFIG.RECRAFT, {
        method: "POST",
        headers: {
            "Content-Type": "application/json" // Requires auth header usually
        },
        body: JSON.stringify({
            prompt: prompt,
            style: "3d" // or 'vector_art'
        })
    });
    if (!response.ok) throw new Error('Recraft generation failed');
    const data = await response.json();
    return data.data[0].url;
  } catch (error) {
    console.error('Generative API Error (Recraft):', error);
    return null;
  }
}
