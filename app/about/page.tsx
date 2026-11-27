import type { Metadata } from "next";
import Link from "next/link";
import { Picture } from "@/components/picture";
import { CATS } from "@/lib/catalog";
import { MAPS_DIR, STORE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "About Us | Shree Shayam Collection, Jind" },
  description:
    "Shree Shayam Collection Enterprises is a clothing store near Eklavya Stadium on Safidon Bypass Road, Urban Estate, Jind. Women’s ethnic wear, kids wear, men’s wear, footwear and bangles. Open daily 9 AM–8 PM.",
  alternates: { canonical: "/about" },
};

const WHY = [
  {
    n: "01",
    title: "The whole family, one shop",
    body: "Women’s ethnic wear, men’s wear, kids wear, footwear and bangles together, so you do not have to cross town for each.",
  },
  {
    n: "02",
    title: "On Safidon Bypass Road",
    body: "Easy to find near Eklavya Stadium, Urban Estate, Jind. Use Get Directions for a map pin to the store.",
  },
  {
    n: "03",
    title: "Open every day",
    body: "9:00 AM to 8:00 PM, seven days a week. Festival or holiday hours can change — message us if you are unsure.",
  },
  {
    n: "04",
    title: "Enquire and order on WhatsApp",
    body: "Ask the price of a piece, or send a cart of items with your name and phone. We confirm stock and how to collect or pay before anything is reserved.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="section about" aria-labelledby="about-title">
        <div className="about-inner">
          <div className="about-copy reveal">
            <p className="eyebrow">About us</p>
            <h1 id="about-title">{STORE.name}</h1>
            <p>
              We are a clothing store on Safidon Bypass Road, near Eklavya Stadium in Urban Estate, Jind, Haryana. Under one roof you can look through women’s ethnic wear — suits, sarees and lehengas — as well as kids wear, men’s wear, footwear and bangles.
            </p>
            <p>
              Come in during store hours to see the current designs, or send us a WhatsApp message with the piece and size you have in mind. We will share the price and whether it is in stock.
            </p>
          </div>
          <aside className="about-card reveal">
            <h3>Visit the store</h3>
            <p>
              Eklavya Stadium,
              <br />
              Safidon Bypass Rd,
              <br />
              Urban Estate, Jind,
              <br />
              Haryana 126102
            </p>
            <p>
              <strong>Open daily</strong>
              <br />
              {STORE.hours}
            </p>
            <a className="btn btn-line" href={MAPS_DIR} target="_blank" rel="noopener">
              Get directions
            </a>
          </aside>
        </div>
      </section>

      <section className="section" aria-labelledby="sell-title">
        <div className="section-head reveal">
          <p className="eyebrow">What we sell</p>
          <h2 id="sell-title">A collection for the whole family</h2>
          <p className="section-lead">
            Designs in the shop change often. These photographs illustrate each category — visit us or ask on WhatsApp to see what is in now. Prices on request.
          </p>
        </div>
        <ul className="sell-list">
          {CATS.map((c) => (
            <li key={c.id}>
              <Link href={`/shop?category=${c.slug}`}>
                <Picture name={c.img} alt={`${c.name} — category illustration.`} sizes="72px" width={400} height={533} />
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section id="why" className="section why" aria-labelledby="why-title">
        <div className="section-head reveal">
          <p className="eyebrow">Why shop with us</p>
          <h2 id="why-title">A simple way to dress the family</h2>
        </div>
        <ol className="why-list">
          {WHY.map((item) => (
            <li key={item.n} className="reveal">
              <span className="why-num">{item.n}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
