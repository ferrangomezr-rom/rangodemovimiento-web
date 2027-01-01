"use client";

import { useEffect, useRef, useState } from "react";

export function RomaDemoVideo({ hasMp4, hasWebm, poster }: { hasMp4: boolean; hasWebm: boolean; poster: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    const box = wrapper.current;
    if (!video || !box) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;

    const addSource = (src: string, type: string) => {
      const source = document.createElement("source");
      source.src = src;
      source.type = type;
      video.appendChild(source);
    };

    const update = () => {
      if (motion.matches) {
        video.pause();
        video.autoplay = false;
        if (video.querySelector("source")) {
          video.replaceChildren();
          video.load();
        }
        setPlaying(false);
        return;
      }

      video.autoplay = true;
      if (!visible) {
        video.pause();
        return;
      }

      video.muted = true;
      video.defaultMuted = true;
      video.setAttribute("muted", "");
      if (!video.querySelector("source")) {
        video.poster = poster;
        video.preload = "metadata";
        if (hasMp4) addSource("/roma/roma-demo.mp4", "video/mp4");
        if (hasWebm) addSource("/roma/roma-demo.webm", "video/webm");
        video.load();
      }
      void video.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
        update();
      },
      { threshold: 0.1 },
    );
    observer.observe(box);
    motion.addEventListener("change", update);
    update();

    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      video.pause();
    };
  }, [hasMp4, hasWebm, poster]);

  return (
    <div className="roma-demo-phone" ref={wrapper}>
      <video
        ref={videoRef}
        className="roma-demo-video"
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        width={780}
        height={1688}
        aria-label="ROMA, el árbol vivo"
        onPlaying={() => setPlaying(true)}
      />
      <img
        className={playing ? "roma-demo-placeholder is-hidden" : "roma-demo-placeholder"}
        src={poster}
        alt=""
        width={780}
        height={1688}
        loading="lazy"
        decoding="async"
      />
      <img
        className="roma-demo-still roma-demo-still-motion"
        src={poster}
        alt="Árbol vivo de ROMA"
        width={780}
        height={1688}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
