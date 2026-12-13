/** Removes Convex wrapper text so users see only the real message. */
export function errorMessage(cause: unknown, fallback: string) {
  if (!(cause instanceof Error)) return fallback;
  const cleaned = cause.message
    .replace(/^\[CONVEX[^\]]*\]\s*/i, "")
    .replace(/^\[Request ID:[^\]]*\]\s*/i, "")
    .replace(/^Server Error\s*/i, "")
    .replace(/^Uncaught Error:\s*/i, "")
    .replace(/\s+at handler[\s\S]*$/i, "")
    .trim();
  return cleaned || fallback;
}
