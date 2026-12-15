"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { gallery } from "@/lib/data";

export function GalleryGrid() {
  const [active, setActive] = useState<number | null>(null);
  const item = active === null ? null : gallery[active];

  useEffect(() => {
    if (active === null) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowLeft") setActive((cur) => (cur === null ? null : (cur + gallery.length - 1) % gallery.length));
      if (event.key === "ArrowRight") setActive((cur) => (cur === null ? null : (cur + 1) % gallery.length));
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active]);

  return (
    <>
      <div className="gallery-grid">
        {gallery.map((photo, index) => (
          <button key={photo.src} type="button" onClick={() => setActive(index)} aria-label={`View ${photo.alt} photo ${index + 1}`}>
            <img src={photo.src} alt={photo.alt} loading="lazy" />
          </button>
        ))}
      </div>
      {item ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={item.alt}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActive(null);
          }}
        >
          <button type="button" aria-label="Close" onClick={() => setActive(null)}><X /></button>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button
              type="button"
              aria-label="Previous photo"
              style={{ position: "static" }}
              onClick={() => setActive((cur) => (cur === null ? null : (cur + gallery.length - 1) % gallery.length))}
            >
              <ChevronLeft />
            </button>
            <img src={item.src} alt={item.alt} />
            <button
              type="button"
              aria-label="Next photo"
              style={{ position: "static" }}
              onClick={() => setActive((cur) => (cur === null ? null : (cur + 1) % gallery.length))}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
