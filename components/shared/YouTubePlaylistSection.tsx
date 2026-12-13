"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useI18n } from "@/components/shared/I18nProvider";
import { YOUTUBE_PLAYLIST_URL } from "@/lib/constants";
import type { YouTubePlaylistVideo } from "@/lib/youtube-playlist";

type PlaylistResponse = {
  videos?: unknown;
  error?: string;
};

function isPlaylistVideo(value: unknown): value is YouTubePlaylistVideo {
  if (typeof value !== "object" || value === null) return false;
  return (
    "id" in value &&
    typeof value.id === "string" &&
    "title" in value &&
    typeof value.title === "string" &&
    "thumbnailUrl" in value &&
    typeof value.thumbnailUrl === "string"
  );
}

type PlaylistStatus = "loading" | "ready" | "empty" | "invalid" | "error";

export default function YouTubePlaylistSection() {
  const { t } = useI18n();
  const playlistUrl = YOUTUBE_PLAYLIST_URL.trim();
  const [videos, setVideos] = useState<YouTubePlaylistVideo[]>([]);
  const [status, setStatus] = useState<PlaylistStatus>("loading");
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playlistUrl) return;
    const controller = new AbortController();

    async function loadPlaylist() {
      try {
        const response = await fetch("/api/youtube-playlist", {
          signal: controller.signal,
        });
        const payload = (await response.json()) as PlaylistResponse;

        if (
          response.status === 400 &&
          payload.error === "invalid_playlist_url"
        ) {
          setStatus("invalid");
          return;
        }
        if (!response.ok) {
          throw new Error(
            `Playlist request failed with status ${response.status}.`,
          );
        }
        if (!Array.isArray(payload.videos)) {
          throw new Error("Playlist response did not contain a video list.");
        }

        const nextVideos = payload.videos.filter(isPlaylistVideo);
        setVideos(nextVideos);
        setStatus(nextVideos.length > 0 ? "ready" : "empty");
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Could not load the YouTube playlist:", error);
        setStatus("error");
      }
    }

    void loadPlaylist();
    return () => controller.abort();
  }, [playlistUrl]);

  if (!playlistUrl) return null;

  const scrollCards = (direction: -1 | 1) => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const firstCard = carousel.querySelector<HTMLElement>(
      "[data-video-card]",
    );
    carousel.scrollBy({
      left: direction * ((firstCard?.offsetWidth ?? carousel.clientWidth) + 16),
      behavior: "smooth",
    });
  };

  return (
    <section
      id="videos"
      className="scroll-mt-24"
      aria-labelledby="youtube-playlist-title"
    >
      <div className="glass-card mx-auto max-w-5xl space-y-4 rounded-3xl border border-border/60 bg-card/70 p-4 sm:space-y-5 sm:p-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl space-y-2">
            <h2
              id="youtube-playlist-title"
              className="text-2xl font-black tracking-tight text-foreground sm:text-3xl"
            >
              {t("landing.videos.title")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {t("landing.videos.subtitle")}
            </p>
          </div>

          {status === "ready" && videos.length > 1 && (
            <div className="flex shrink-0 gap-2 self-end">
              <button
                type="button"
                aria-label={t("landing.videos.previous")}
                onClick={() => scrollCards(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-background/70 text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={t("landing.videos.next")}
                onClick={() => scrollCards(1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-border/60 bg-background/70 text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </header>

        {status === "loading" ? (
          <div className="flex gap-4 overflow-hidden" aria-hidden="true">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="aspect-video w-[85%] shrink-0 animate-pulse rounded-2xl bg-muted/50 sm:w-[48%] lg:w-[32%]"
              />
            ))}
          </div>
        ) : status === "ready" ? (
          <div
            ref={carouselRef}
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2"
            aria-label={t("landing.videos.carousel")}
          >
            {videos.map((video) => (
              <article
                key={video.id}
                data-video-card
                className="w-[85%] shrink-0 snap-start sm:w-[48%] lg:w-[32%]"
              >
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-border/50 bg-black">
                  {playingVideoId === video.id ? (
                    <iframe
                      className="absolute inset-0 h-full w-full"
                      src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(video.id)}?autoplay=1`}
                      title={video.title}
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      aria-label={t("landing.videos.playVideo", {
                        title: video.title,
                      })}
                      onClick={() => setPlayingVideoId(video.id)}
                      className="group absolute inset-0 flex h-full w-full items-center justify-center"
                    >
                      <Image
                        src={video.thumbnailUrl}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 85vw, (max-width: 1024px) 48vw, 32vw"
                        unoptimized
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-black/25 transition-colors group-hover:bg-black/40" />
                      <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
                        <Play className="ml-0.5 h-5 w-5 fill-current" />
                      </span>
                    </button>
                  )}
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-bold text-foreground">
                  {video.title}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p
            role={status === "error" || status === "invalid" ? "alert" : "status"}
            className="rounded-xl border border-border/50 bg-muted/30 p-4 text-center text-sm text-muted-foreground"
          >
            {status === "invalid"
              ? t("landing.videos.invalidPlaylist")
              : status === "error"
                ? t("landing.videos.loadError")
                : t("landing.videos.empty")}
          </p>
        )}
      </div>
    </section>
  );
}
