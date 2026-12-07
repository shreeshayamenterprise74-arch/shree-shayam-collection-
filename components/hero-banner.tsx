"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/img/hero-suits.jpg",
    href: "/shop?category=ladies-suits",
    label: "Linen suits",
    alt: "Linen suit sets from the shop, in mustard, green and black print.",
  },
  {
    src: "/img/hero-sarees.jpg",
    href: "/shop?category=sarees",
    label: "Chanderi silk",
    alt: "Chanderi silk pieces from the shop, draped with a matching blouse piece.",
  },
  {
    src: "/img/hero-mens.jpg",
    href: "/shop?category=mens-wear",
    label: "Men's wear",
    alt: "Men's sweatshirts and a tracksuit from the shop.",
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
