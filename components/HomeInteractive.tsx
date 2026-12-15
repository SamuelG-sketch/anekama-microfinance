"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroSlides, testimonials } from "@/lib/data";

export function HeroSlider() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % heroSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="header-slider" aria-hidden="true">
      {heroSlides.map((src, slideIndex) => (
        <div
          key={src}
          className={slideIndex === index ? "slide active" : "slide"}
          style={{ backgroundImage: `url('${src}')` }}
        />
      ))}
    </div>
  );
}

export function TestimonialSlider() {
  const [index, setIndex] = useState(0);
  const item = testimonials[index];

  return (
    <div className="testimonial-slider">
      <figure className="testimonial active">
        <img src={item.image} alt={item.name} className="testimonial-img" />
        <div>
          <blockquote className="testimonial-text">“{item.quote}”</blockquote>
          <figcaption className="testimonial-author">{item.name}</figcaption>
        </div>
      </figure>
      <div className="testimonial-controls">
        <button type="button" aria-label="Previous testimonial" onClick={() => setIndex((current) => (current + testimonials.length - 1) % testimonials.length)}>
          <ChevronLeft />
        </button>
        <button type="button" aria-label="Next testimonial" onClick={() => setIndex((current) => (current + 1) % testimonials.length)}>
          <ChevronRight />
        </button>
      </div>
    </div>
  );
}
