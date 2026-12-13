"use client";

import { useI18n } from "@/components/shared/I18nProvider";
import { YOUTUBE_PLAYLIST_URL } from "@/lib/constants";

function getPlaylistId(playlistUrl: string): string | null {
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

export default function YouTubePlaylistSection() {
  const { t } = useI18n();
  const playlistUrl = YOUTUBE_PLAYLIST_URL.trim();
  if (!playlistUrl) return null;

  const playlistId = getPlaylistId(playlistUrl);

  return (
    <section
      id="videos"
      className="scroll-mt-24"
      aria-labelledby="youtube-playlist-title"
    >
      <div className="glass-card mx-auto max-w-5xl space-y-4 rounded-3xl border border-border/60 bg-card/70 p-4 sm:space-y-5 sm:p-6">
        <header className="mx-auto max-w-2xl space-y-2 text-center">
          <h2
            id="youtube-playlist-title"
            className="text-2xl font-black tracking-tight text-foreground sm:text-3xl"
          >
            {t("landing.videos.title")}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t("landing.videos.subtitle")}
          </p>
        </header>

        {playlistId ? (
          <div className="aspect-video overflow-hidden rounded-2xl border border-border/50 bg-black shadow-lg shadow-black/10">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(playlistId)}`}
              title={t("landing.videos.title")}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        ) : (
          <p
            role="alert"
            className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-center text-xs text-amber-800 dark:text-amber-200"
          >
            {t("landing.videos.invalidPlaylist")}
          </p>
        )}
      </div>
    </section>
  );
}
