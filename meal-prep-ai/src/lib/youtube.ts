export function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

export function detectPlatform(
  url: string
): "youtube" | "instagram" | "tiktok" | "unknown" {
  if (url.includes("youtube.com") || url.includes("youtu.be"))
    return "youtube";
  if (url.includes("instagram.com")) return "instagram";
  if (url.includes("tiktok.com")) return "tiktok";
  return "unknown";
}

interface VideoMetadata {
  title: string;
  description: string;
  captions: string;
}

export async function fetchYouTubeContent(
  videoId: string
): Promise<VideoMetadata> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    throw new Error("YOUTUBE_API_KEY is not configured");
  }

  const metadataUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`;
  const metadataRes = await fetch(metadataUrl);

  if (!metadataRes.ok) {
    throw new Error(`YouTube API error: ${metadataRes.status}`);
  }

  const metadataJson = await metadataRes.json();
  const snippet = metadataJson.items?.[0]?.snippet;

  if (!snippet) {
    throw new Error("Video not found");
  }

  const captions = await fetchCaptions(videoId, apiKey);

  return {
    title: snippet.title,
    description: snippet.description,
    captions,
  };
}

async function fetchCaptions(
  videoId: string,
  apiKey: string
): Promise<string> {
  const captionsUrl = `https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=${videoId}&key=${apiKey}`;
  const captionsRes = await fetch(captionsUrl);

  if (!captionsRes.ok) return "";

  const captionsJson = await captionsRes.json();
  const englishTrack = captionsJson.items?.find(
    (item: { snippet: { language: string } }) =>
      item.snippet.language === "en" ||
      item.snippet.language.startsWith("en-")
  );

  if (!englishTrack) return "";

  // The YouTube captions download API requires OAuth for full transcript.
  // For MVP, we rely on the video title + description which usually contain
  // the full recipe for food content creators.
  return "";
}

export function buildRecipeText(metadata: VideoMetadata): string {
  const parts = [`Title: ${metadata.title}`];

  if (metadata.description) {
    parts.push(`Description:\n${metadata.description}`);
  }

  if (metadata.captions) {
    parts.push(`Transcript:\n${metadata.captions}`);
  }

  return parts.join("\n\n");
}
