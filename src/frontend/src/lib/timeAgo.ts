/**
 * Converts a backend nanosecond timestamp to a human-readable time-ago string.
 * @param timestamp - Backend timestamp in nanoseconds
 * @returns Human-readable time-ago string (e.g., "2m ago", "3h ago", "Yesterday")
 */
export function formatTimeAgo(timestamp: bigint): string {
  const now = Date.now();
  const timestampMs = Number(timestamp) / 1_000_000;
  const diffMs = now - timestampMs;
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) {
    return "Just now";
  }
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }
  if (diffHours < 24) {
    return `${diffHours}h ago`;
  }
  if (diffDays === 1) {
    return "Yesterday";
  }
  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }
  // For older dates, show the actual date
  const date = new Date(timestampMs);
  return date.toLocaleDateString();
}
