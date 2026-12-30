"use client";

import { useEffect, useRef } from "react";

import type { Picture } from "./content";

/** A silent film that plays while it is asked to and on screen; until then, and with less motion, its first picture. */
export function Film({ picture, playing, className }: { picture: Picture; playing: boolean; className?: string }) {
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = film.current!;
    el.defaultPlaybackRate = el.playbackRate = picture.pace ?? 1;
    // Fetched a screen early, so that it can start at once
    const soon = new IntersectionObserver(([seen]) => seen.isIntersecting && (el.preload = "auto"), { rootMargin: "100% 0px" });
    soon.observe(el);
    return () => soon.disconnect();
  }, [picture.pace]);
  useEffect(() => {
    if (!playing) return;
    const el = film.current!;
    const watch = new IntersectionObserver(([seen]) => {
      if (seen.isIntersecting) void el.play().catch(() => {});
      else el.pause();
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      el.pause();
    };
  }, [playing]);
  return (
    <video ref={film} className={className} style={{ objectPosition: picture.focus }} src={picture.film} poster={picture.src} aria-label={picture.alt} role="img" muted loop playsInline preload="none" />
  );
}
