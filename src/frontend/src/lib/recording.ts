/**
 * Shared Safari-compatible audio recording utilities.
 * Prioritizes formats that work across all browsers, especially Safari.
 */

export interface RecordingResult {
  audioBytes: Uint8Array;
  mimeType: string;
  duration: bigint;
}

/**
 * Gets the best Safari-compatible MIME type for MediaRecorder.
 * Safari supports audio/mp4, while Chrome/Firefox prefer audio/webm.
 * We prioritize cross-browser compatibility.
 */
export function getSafariCompatibleMimeType(): string {
  // Priority order: mp4 (Safari native) > webm (Chrome/Firefox)
  const preferredTypes = [
    "audio/mp4",
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/ogg;codecs=opus",
  ];

  for (const type of preferredTypes) {
    if (MediaRecorder.isTypeSupported(type)) {
      return type;
    }
  }

  // Fallback - should rarely happen on modern browsers
  return "audio/webm";
}

/**
 * Checks if the browser supports Safari-compatible audio recording.
 * @throws Error with user-friendly message if recording is not supported
 */
export function checkRecordingSupport(): void {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error(
      "Audio recording is not supported on this browser or device. Please try using a modern browser like Chrome, Safari, or Firefox.",
    );
  }

  if (!window.MediaRecorder) {
    throw new Error(
      "Audio recording is not supported on this browser. Please update your browser or try a different one.",
    );
  }

  const mimeType = getSafariCompatibleMimeType();
  if (!MediaRecorder.isTypeSupported(mimeType)) {
    throw new Error(
      "Your browser does not support any compatible audio recording format. Please try using Chrome, Safari, or Firefox.",
    );
  }
}

/**
 * Creates a MediaRecorder with Safari-compatible settings.
 * @param stream - The MediaStream from getUserMedia
 * @returns MediaRecorder instance configured for cross-browser compatibility
 */
export function createSafariCompatibleRecorder(
  stream: MediaStream,
): MediaRecorder {
  const mimeType = getSafariCompatibleMimeType();

  try {
    return new MediaRecorder(stream, { mimeType });
  } catch (error) {
    // Fallback: try without specifying mimeType
    console.warn(
      "Failed to create MediaRecorder with specified mimeType, trying default:",
      error,
    );
    return new MediaRecorder(stream);
  }
}

/**
 * Gets the actual MIME type from a MediaRecorder instance.
 * Falls back to Safari-compatible type if not available.
 */
export function getRecorderMimeType(mediaRecorder: MediaRecorder): string {
  if (mediaRecorder.mimeType) {
    return mediaRecorder.mimeType;
  }
  return getSafariCompatibleMimeType();
}
