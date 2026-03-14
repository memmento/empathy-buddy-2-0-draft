/**
 * Shared audio utilities for creating playable audio from backend bytes.
 */

/**
 * Creates a Blob URL from audio bytes using the provided MIME type.
 * @param audioBytes - The audio data as Uint8Array
 * @param mimeType - The MIME type of the audio (e.g., 'audio/webm', 'audio/mp4', 'audio/wav')
 * @returns A blob URL that can be used with Audio or <audio> elements
 */
export function createAudioBlobUrl(
  audioBytes: Uint8Array,
  mimeType: string,
): string {
  // Create a new Uint8Array to ensure proper ArrayBuffer type compatibility
  const safeBytes = new Uint8Array(audioBytes);
  const blob = new Blob([safeBytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

/**
 * Creates an Audio element from audio bytes using the provided MIME type.
 * @param audioBytes - The audio data as Uint8Array
 * @param mimeType - The MIME type of the audio (e.g., 'audio/webm', 'audio/mp4', 'audio/wav')
 * @returns An Audio element ready to play
 */
export function createAudioElement(
  audioBytes: Uint8Array,
  mimeType: string,
): HTMLAudioElement {
  const url = createAudioBlobUrl(audioBytes, mimeType);
  return new Audio(url);
}

/**
 * Gets the MIME type from a MediaRecorder instance or falls back to a Safari-compatible default.
 * @param mediaRecorder - The MediaRecorder instance
 * @returns The MIME type string
 * @deprecated Use getSafariCompatibleMimeType from recording.ts instead
 */
export function getMediaRecorderMimeType(mediaRecorder: MediaRecorder): string {
  // Try to get the actual MIME type from the MediaRecorder
  if (mediaRecorder.mimeType) {
    return mediaRecorder.mimeType;
  }

  // Fallback: check what the browser supports, prioritizing Safari-compatible formats
  const types = [
    "audio/mp4", // Safari native
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
  ];

  for (const type of types) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }

  // Last resort fallback
  return "audio/webm";
}
