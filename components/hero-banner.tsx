"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const SLIDES = [
  {
    src: "/img/banner-ethnic.jpg",
    href: "/shop",
    label: "Ethnic wear",
    alt: "Shree Shayam Collection banner with women’s suits, a saree, kids wear and men’s wear.",
  },
  {
    src: "/img/banner-tradition.jpg",
    href: "/shop",
    label: "Tradition in every thread",
    alt: "Shree Shayam Collection family banner: Tradition in Every Thread, with ethnic wear, sarees, lehengas and kids and men’s wear.",
  },
  {
    src: "/img/banner-family.jpg",
    href: "/shop",
    label: "Family collection",
    alt: "Shree Shayam Collection family banner with ethnic wear, sarees, lehengas and kids and men’s wear.",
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
      className="hero-banner"
      aria-roledescription="carousel"
      aria-label="Collection banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hero-photo">
        {SLIDES.map((item, i) => {
          const nearby = i === index || i === (index + 1) % SLIDES.length;
          if (!nearby) return null;
          return (
            <img
              key={item.src}
              className={i === index ? "is-active" : undefined}
              src={item.src}
              width={1672}
              height={941}
              alt={i === index ? item.alt : ""}
              aria-hidden={i !== index}
              loading={i === index ? "eager" : "lazy"}
              fetchPriority={i === index ? "high" : "low"}
              decoding="async"
            />
          );
        })}
      </div>
      <div className="hero-bar">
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
      </div>
    </figure>
  );
}
