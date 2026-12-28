import { useEffect, useRef } from 'react';

/** A silent looping clip that plays only while it is on screen, and never for visitors who ask for less motion. */
export function AutoplayVideo({ src, poster, label, controls = false }: { src: string; poster: string; label: string; controls?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    video.muted = true; // Browsers only autoplay muted video, and the prerendered HTML has no muted attribute.
    const observer = new IntersectionObserver(entries => {
      // A fast jump can deliver several changes at once; only the latest one is current.
      if (!entries[entries.length - 1].isIntersecting) { if (!controls) video.pause(); return; }
      video.play().catch(() => { /* The poster stays if autoplay is blocked. */ });
      if (controls) observer.disconnect(); // From here the visitor's own play and pause decide.
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => observer.disconnect();
  }, [controls]);

  return <video ref={ref} src={src} poster={poster} aria-label={label} controls={controls} muted loop playsInline preload="none" />;
}
