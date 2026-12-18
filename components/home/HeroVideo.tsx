"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A muted, looping background video for one cover story.
 *
 * In video mode the photo is not rendered at all: the poster is the clip's own first
 * frame, so the visitor only ever sees the video. All clips start loading once the hero is
 * on screen (they are small), so switching stories is instant and never flashes a still.
 * The files are cached for a year (see next.config.ts headers).
 */
export function HeroVideo({
  src,
  poster,
  active,
  paused,
  onReady,
}: {
  src: string;
  poster?: string | null;
  active: boolean;
  paused: boolean;
  onReady?: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  // Track whether the hero is in the viewport, so we never play (or fetch) off screen.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Attach the source the first time the hero is visible, for every slide, so the next
  // story is already buffered when it comes in.
  useEffect(() => {
    if (onScreen) setLoad(true);
  }, [onScreen]);

  // Play only while active, visible and not paused. A story that comes back starts at its
  // first frame, matching the poster.
  useEffect(() => {
    const el = video.current;
    if (!el || !load) return;
    if (active && onScreen && !paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
      if (!active) el.currentTime = 0;
    }
  }, [active, onScreen, paused, load]);

  return (
    <video
      ref={video}
      src={load ? src : undefined}
      poster={poster ?? undefined}
      preload={load ? "auto" : "none"}
      muted
      loop
      playsInline
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onLoadedData={onReady}
      className="pointer-events-none absolute inset-0 size-full object-cover"
    />
  );
}
