export function tsToSec(ts: string): number {
  const parts = ts.trim().split(":").map(Number);
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  return Number(ts) || 0;
}

export function extractVideoId(youtubeUrl: string): string | null {
  try {
    const url = new URL(youtubeUrl);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.replace("/", "");
    }
    return url.searchParams.get("v");
  } catch {
    return null;
  }
}

export function ytWatchUrl(youtubeUrl: string, startTs?: string): string {
  const id = extractVideoId(youtubeUrl);
  if (!id) return youtubeUrl;
  const sec = startTs ? tsToSec(startTs) : 0;
  return `https://www.youtube.com/watch?v=${id}${sec > 0 ? `&t=${sec}s` : ""}`;
}

export function ytEmbedUrl(youtubeUrl: string, startTs?: string, endTs?: string): string {
  const id = extractVideoId(youtubeUrl);
  if (!id) return youtubeUrl;
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    modestbranding: "1",
  });
  if (startTs) params.set("start", String(tsToSec(startTs)));
  if (endTs) params.set("end", String(tsToSec(endTs)));
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}
