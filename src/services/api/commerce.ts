import { API_CONFIG } from './config';
import { mockFurniture } from '../../data/mockFurniture';

// Using Rainforest API to search Amazon for real furniture
// LIMIT: 100 requests (Free tier)
export async function searchFurniture(query: string) {
  if (!API_CONFIG.RAINFOREST) {
    console.warn('No Rainforest API key, returning mock data');
    return mockFurniture.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
  }

  try {
    const params = new URLSearchParams({
      api_key: API_CONFIG.RAINFOREST,
      type: 'search',
      amazon_domain: 'amazon.com',
      search_term: query,
    });

    const response = await fetch(`https://api.rainforestapi.com/request?${params}`);
    
    if (!response.ok) {
      throw new Error(`Rainforest API failed: ${response.status}`);
    }

    const data = await response.json();
    
    // Map Amazon search results to our Furniture Type
    if (data.search_results && data.search_results.length > 0) {
      return data.search_results.slice(0, 10).map((item: any, index: number) => ({
        id: item.asin || `amz-${index}`,
        name: item.title,
        category: 'Generated', // Fallback category
        price: item.price?.value?.toString() || '??',
        image: item.image,
        model3d: null,
        description: item.title,
        sustainable: false, // Could infer from title
        retailer: 'Amazon',
        material: 'Mixed',
        matchScore: 0.95,
        link: item.link
      }));
    }
    
    return [];

  } catch (error) {
    console.error('Commerce API Error:', error);
    // Fallback to mock data to protect the demo
    return mockFurniture.filter(item => item.name.toLowerCase().includes(query.toLowerCase()));
  }
}

// Using Overpass API for local stores (100% Free)
export async function findNearbyFurnitureStores(lat: number, lon: number) {
  try {
    const query = `
      [out:json];
      node["shop"="furniture"](around:5000,${lat},${lon});
      out 5;
    `;
    const response = await fetch(API_CONFIG.OVERPASS, {
      method: 'POST',
      body: query
    });
    
    if (!response.ok) throw new Error('Overpass API failed');
    
    const data = await response.json();
    return data.elements.map((el: any) => ({
      name: el.tags.name || 'Local Furniture Store',
      lat: el.lat,
      lon: el.lon,
      distance: 'Nearby'
    }));
  } catch (error) {
    console.error('Overpass API Error:', error);
    return [];
  }
}
