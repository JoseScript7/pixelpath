export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

export const chatResponses: Record<string, string> = {
  'mid-century':
    'I\'ve updated the design to Mid-Century Modern. Added walnut wood accents, a teal velvet sofa, and a mustard accent chair. The brass floor lamp adds warm task lighting. Your existing rug has been kept as requested.',
  'minimalist':
    'Going minimal! I\'ve stripped back to clean lines — white walls, a low-profile gray sofa, and hidden storage. The single large art piece becomes the focal point. All clutter removed.',
  'more plants':
    'Great choice! I\'ve added a fiddle leaf fig in the corner, a trailing pothos on the shelf, and a small succulent arrangement on the coffee table. Total greenery budget: ₹6,500.',
  'warmer':
    'I\'ve warmed up the palette — switched to honey oak flooring, added terracotta throw pillows, and changed the accent wall to a warm clay tone. The lighting is now set to golden hour.',
  'cheaper':
    'Budget-friendly swap! I\'ve replaced the designer sofa with the IKEA KIVIK (₹58,000 → ₹39,000), switched the coffee table to LACK (₹3,500), and found a similar rug on Urban Ladder for 40% less. New total: ₹98,500.',
  default:
    'I\'ve analyzed your request and made adjustments to the design. The room maintains its structural integrity while incorporating your preferences. Would you like me to refine anything further?',
};

export function getAIResponse(userMessage: string): string {
  const lower = userMessage.toLowerCase();
  if (lower.includes('mid-century') || lower.includes('midcentury') || lower.includes('retro')) {
    return chatResponses['mid-century'];
  }
  if (lower.includes('minimal') || lower.includes('clean') || lower.includes('simple')) {
    return chatResponses['minimalist'];
  }
  if (lower.includes('plant') || lower.includes('green') || lower.includes('nature')) {
    return chatResponses['more plants'];
  }
  if (lower.includes('warm') || lower.includes('cozy') || lower.includes('cosy')) {
    return chatResponses['warmer'];
  }
  if (lower.includes('cheap') || lower.includes('budget') || lower.includes('afford') || lower.includes('less')) {
    return chatResponses['cheaper'];
  }
  return chatResponses['default'];
}
