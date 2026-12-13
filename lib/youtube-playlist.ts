export interface YouTubePlaylistVideo {
  id: string;
  title: string;
  thumbnailUrl: string;
}

export function getYouTubePlaylistId(playlistUrl: string): string | null {
  try {
    const url = new URL(playlistUrl);
    const hostname = url.hostname.replace(/^www\./, "");
    if (
      url.protocol !== "https:" ||
      (hostname !== "youtube.com" && hostname !== "m.youtube.com")
    ) {
      return null;
    }

    const playlistId = url.searchParams.get("list");
    return playlistId && /^[\w-]+$/.test(playlistId) ? playlistId : null;
  } catch {
    return null;
  }
}

function decodeXmlText(value: string): string {
  return value
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, "$1")
    .replace(
      /&(#x[\da-f]{1,6}|#\d{1,7}|amp|lt|gt|quot|apos);/gi,
      (entity) => {
        const name = entity.slice(1, -1).toLowerCase();
        if (name.startsWith("#x") || name.startsWith("#")) {
          const codePoint = Number.parseInt(
            name.startsWith("#x") ? name.slice(2) : name.slice(1),
            name.startsWith("#x") ? 16 : 10,
          );
          return Number.isInteger(codePoint) && codePoint <= 0x10ffff
            ? String.fromCodePoint(codePoint)
            : entity;
        }

        const namedEntities: Record<string, string> = {
          amp: "&",
          lt: "<",
          gt: ">",
          quot: '"',
          apos: "'",
        };
        return namedEntities[name] ?? entity;
      },
    );
}

export function parseYouTubePlaylistFeed(xml: string): YouTubePlaylistVideo[] {
  const videos: YouTubePlaylistVideo[] = [];

  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([\s\S]*?)<\/yt:videoId>/)?.[1]?.trim();
    const rawTitle = entry.match(/<title>([\s\S]*?)<\/title>/)?.[1];
    if (!id || !/^[\w-]{11}$/.test(id) || !rawTitle) continue;

    videos.push({
      id,
      title: decodeXmlText(rawTitle).trim(),
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    });
  }

  return videos;
}
