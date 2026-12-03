"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/img/hero-women.jpg",
    href: "/shop?category=ladies-suits",
    label: "Women's wear",
    alt: "Women's ethnic wear laid out: a maroon suit, saree and dupatta.",
  },
  {
    src: "/img/hero-kids.jpg",
    href: "/shop?category=kids-wear",
    label: "Kids wear",
    alt: "Kids ethnic clothes laid out: a small kurta and a floral frock.",
  },
  {
    src: "/img/hero-bangles.jpg",
    href: "/shop?category=bangles",
    label: "Bangles and accessories",
    alt: "Bangles, jhumka earrings and a gold necklace.",
  },
];

export function HeroBanner() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = SLIDES[index];

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || paused) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % SLIDES.length);
    }, 5000);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <figure
      className="hero-photo"
      aria-roledescription="carousel"
      aria-label="Collection banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {SLIDES.map((item, i) => {
        const nearby = i === index || i === (index + 1) % SLIDES.length;
        if (!nearby) return null;
        return (
          <img
            key={item.src}
            className={i === index ? "is-active" : undefined}
            src={item.src}
            width={1280}
            height={720}
            alt={i === index ? item.alt : ""}
            aria-hidden={i !== index}
            loading={i === index ? "eager" : "lazy"}
            fetchPriority={i === index ? "high" : "low"}
            decoding="async"
          />
        );
      })}
      <Link href={slide.href} className="hero-shop">
        Shop Now
        <span aria-hidden="true"> →</span>
      </Link>
      <div className="hero-dots" role="tablist" aria-label="Choose a banner">
        {SLIDES.map((item, i) => (
          <button
            key={item.src}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={item.label}
            className={i === index ? "is-on" : undefined}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </figure>
  );
}
