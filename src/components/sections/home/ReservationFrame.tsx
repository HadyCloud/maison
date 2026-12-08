"use client";

import { useEffect, useRef } from "react";

/** The booking form of the reservations platform, sized to its content (postMessage "resa:height"). */
export function ReservationFrame({ src, origin, title }: { src: string; origin: string; title: string }) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const frame = ref.current;
      if (!frame || e.origin !== origin || e.source !== frame.contentWindow) return;
      const data = e.data as { type?: string; height?: unknown } | null;
      if (data?.type === "resa:height" && typeof data.height === "number") {
        frame.style.height = `${Math.ceil(data.height)}px`;
        frame.style.minHeight = "0";
      } else if (data?.type === "resa:sent" && frame.getBoundingClientRect().top < 0) {
        // The confirmation is much shorter than the form: bring it back into view.
        frame.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [origin]);

  return (
    <iframe
      ref={ref}
      src={src}
      title={title}
      loading="lazy"
      className="block min-h-[36rem] w-full border-0 bg-transparent"
      style={{ colorScheme: "light" }}
    />
  );
}
