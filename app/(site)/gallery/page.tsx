import type { Metadata } from "next";
import { GalleryGrid } from "@/components/GalleryGrid";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos from Anekama Microfinance offices, workshops, awards, and community engagements.",
  alternates: { canonical: "/gallery" },
};

export default function GalleryPage() {
  return (
    <>
      <PageHero title="Our Gallery" text="Moments from our branches, client workshops, and recognition events" image="/img/at.jpg" />
      <main>
        <section className="section">
          <div className="container">
            <div className="section-head">
              <h2>Life at Anekama Microfinance</h2>
              <p>Select any photo to inspect it closer.</p>
            </div>
            <GalleryGrid />
          </div>
        </section>
      </main>
    </>
  );
}
