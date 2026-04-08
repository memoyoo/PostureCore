/**
 * Bridge utilities for communicating with the MediaPipe Face Mesh WebView.
 *
 * Protocol:
 * - RN -> WebView: { type: 'process', imageData: 'data:image/jpeg;base64,...' }
 * - WebView -> RN: { type: 'ready' }
 * - WebView -> RN: { type: 'landmarks', landmarks: number[][], imageWidth, imageHeight }
 * - WebView -> RN: { type: 'no_face' }
 * - WebView -> RN: { type: 'error', error: string }
 */

export type FaceMeshMessage =
  | { type: 'ready' }
  | { type: 'landmarks'; landmarks: [number, number, number][]; imageWidth: number; imageHeight: number }
  | { type: 'no_face' }
  | { type: 'error'; error: string };

export function createProcessCommand(base64ImageData: string): string {
  const payload = JSON.stringify({ type: 'process', imageData: base64ImageData });
  const imageDataLiteral = JSON.stringify(base64ImageData);

  return `
    (function () {
      try {
        if (typeof window.__primeFormProcessImage === 'function') {
          window.__primeFormProcessImage(${imageDataLiteral});
          return;
        }

        const message = ${JSON.stringify(payload)};
        window.dispatchEvent(new MessageEvent('message', { data: message }));
        document.dispatchEvent(new MessageEvent('message', { data: message }));
      } catch (error) {
        const message = error && typeof error === 'object' && 'message' in error
          ? String(error.message)
          : String(error);
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'error',
            error: 'Bridge invocation failed: ' + message,
          }));
        }
      }
    })();
    true;
  `;
}

export function parseWebViewMessage(data: string): FaceMeshMessage | null {
  try {
    const parsed = JSON.parse(data);
    if (parsed.type === 'ready' || parsed.type === 'landmarks' || parsed.type === 'no_face' || parsed.type === 'error') {
      return parsed as FaceMeshMessage;
    }
    return null;
  } catch {
    return null;
  }
}
