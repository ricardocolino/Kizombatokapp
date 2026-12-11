
const WORKER_URL = import.meta.env.VITE_R2_WORKER_URL || "https://cdn.angochat.ao";

function rewriteMediaHost(rawUrl: string): string {
  const url = rawUrl.trim();
  if (!url) return '';

  if (
    WORKER_URL &&
    (url.includes('r2.dev') ||
      url.includes('workers.dev') ||
      url.includes('pub-787d908cd4db458da923c4d16758ba46'))
  ) {
    try {
      const parsed = new URL(url);
      if (
        parsed.hostname.includes('r2.dev') ||
        parsed.hostname.includes('workers.dev') ||
        parsed.hostname.includes('pub-')
      ) {
        return `${WORKER_URL.replace(/\/$/, '')}${parsed.pathname}${parsed.search}`;
      }
    } catch {
      // Invalid URL, return trimmed string
    }
  }

  return url;
}

/**
 * Parses a media_url value that may be a single URL, a JSON array of URLs,
 * or a comma-separated list of URLs, rewriting legacy R2/worker hosts to the CDN.
 */
export function parseMediaUrls(mediaUrl: string | string[] | null | undefined): string[] {
  if (!mediaUrl) return [];

  if (Array.isArray(mediaUrl)) {
    return mediaUrl
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map(rewriteMediaHost)
      .filter(Boolean);
  }

  const trimmed = mediaUrl.trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .map(rewriteMediaHost)
          .filter(Boolean);
      }
    } catch {
      // Not a valid JSON array, fall through
    }
  }

  if (/,\s*https?:\/\//i.test(trimmed)) {
    return trimmed
      .split(/,\s*(?=https?:\/\/)/i)
      .map(rewriteMediaHost)
      .filter(Boolean);
  }

  return [rewriteMediaHost(trimmed)].filter(Boolean);
}

/**
 * Parses a media URL which might be a JSON array string or comma-separated list.
 * @param mediaUrl The media URL string from the database.
 * @returns The first resolved URL, or an empty string.
 */
export function parseMediaUrl(mediaUrl: string | null | undefined): string {
  return parseMediaUrls(mediaUrl)[0] || '';
}

