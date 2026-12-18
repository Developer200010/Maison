"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/**
 * A muted, looping background video for one cover story.
 *
 * Lazy by design: nothing is downloaded until this slide is active, video mode is on and the
 * hero is on screen. Once fetched, the file stays in memory (and in the browser cache, see
 * next.config.ts headers), so revisiting the slide is instant. The photo underneath shows
 * until the first frame is ready, then the video fades in over it.
 */
export function HeroVideo({ src, active, paused }: { src: string; poster?: string | null; active: boolean; paused: boolean }) {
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

  // First time it is needed, attach the source.
  useEffect(() => {
    if (active && onScreen) setLoad(true);
  }, [active, onScreen]);

  // Play only while active, visible and not paused by the visitor.
  useEffect(() => {
    const el = video.current;
    if (!el || !load) return;
    if (active && onScreen && !paused) {
      el.play().catch(() => {});
    } else {
      el.pause();
    }
    if (!active) gsap.to(el, { autoAlpha: 0, duration: 0.4 });
  }, [active, onScreen, paused, load]);

  return (
    <video
      ref={video}
      src={load ? src : undefined}
      preload="none"
      muted
      loop
      playsInline
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
      onPlaying={(e) => {
        if (active) gsap.to(e.currentTarget, { autoAlpha: 1, duration: 0.6, ease: "power2.out" });
      }}
      className="pointer-events-none absolute inset-0 size-full object-cover opacity-0"
    />
  );
}
