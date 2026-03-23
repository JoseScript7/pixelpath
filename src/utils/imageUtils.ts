// VISIONA — Image Utilities
// Converts blob URLs to base64 for API calls.

/**
 * Convert a blob URL or file:// URI to a base64 data URI.
 * Works on web (blob:) and native (file://).
 */
export async function imageToBase64(uri: string): Promise<string> {
  // If it's already a data URI, return as-is
  if (uri.startsWith('data:')) return uri;

  // If it's a remote https URL, return as-is (APIs can fetch it directly)
  if (uri.startsWith('https://') || uri.startsWith('http://')) return uri;

  // Blob URL or file URI — fetch and convert
  try {
    const response = await fetch(uri);
    const blob = await response.blob();
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (e) {
    console.warn('[VISIONA] imageToBase64 failed, returning original URI:', e);
    return uri;
  }
}

/**
 * Check if a URL is remotely accessible by APIs (not a local blob).
 */
export function isRemoteUrl(url: string): boolean {
  return url.startsWith('https://') || url.startsWith('http://');
}
