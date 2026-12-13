import { NextResponse } from "next/server";
import { YOUTUBE_PLAYLIST_URL } from "@/lib/constants";
import {
  getYouTubePlaylistId,
  parseYouTubePlaylistFeed,
} from "@/lib/youtube-playlist";

export async function GET() {
  const playlistId = getYouTubePlaylistId(YOUTUBE_PLAYLIST_URL.trim());
  if (!playlistId) {
    return NextResponse.json(
      { error: "invalid_playlist_url" },
      { status: 400 },
    );
  }

  try {
    const response = await fetch(
      `https://www.youtube.com/feeds/videos.xml?playlist_id=${encodeURIComponent(playlistId)}`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(8_000),
      },
    );

    if (!response.ok) {
      console.error(
        `YouTube playlist feed returned status ${response.status}.`,
      );
      return NextResponse.json(
        { error: "playlist_unavailable" },
        { status: 502 },
      );
    }

    const videos = parseYouTubePlaylistFeed(await response.text());
    return NextResponse.json(
      { videos },
      {
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (error) {
    console.error("Failed to fetch the YouTube playlist feed:", error);
    return NextResponse.json(
      { error: "playlist_unavailable" },
      { status: 502 },
    );
  }
}
