import Link from "next/link";
import { HeroBanner } from "@/components/hero-banner";
import { ProductImage } from "@/components/product-image";
import { ProductCard } from "@/components/product-card";
import { getCatalog } from "@/lib/shop";
import { MAPS_DIR, STORE } from "@/lib/site";

export const revalidate = 60;

const PER_CATEGORY = 4;

export default async function HomePage() {
  const { categories, products } = await getCatalog();
  const groups = categories
    .map((category) => {
      const items = products.filter((product) => product.catSlug === category.id);
      const featured = items.filter((product) => product.featured);
      const rest = items.filter((product) => !product.featured);
      return { category, total: items.length, pieces: [...featured, ...rest].slice(0, PER_CATEGORY) };
    })
    .filter((group) => group.pieces.length);

  return (
    <>
      <section id="home" className="hero" aria-label="Featured collections">
        <h1 className="visually-hidden">Clothes for the whole family</h1>
        <HeroBanner />
      </section>

      <section id="categories" className="section cats" aria-labelledby="cats-title">
        <div className="section-head reveal">
          <p className="eyebrow">Browse by category</p>
          <h2 id="cats-title">What you’ll find in the store</h2>
          <p className="section-lead">
            These photographs illustrate each category. Designs in the shop change often — visit us or ask on WhatsApp to see what is in now. Prices on request.
          </p>
        </div>
        <div className="cat-grid" id="cat-grid">
          {categories.map((category) => (
            <Link key={category.id} className="cat-tile reveal" href={`/shop?category=${category.id}`}>
              <ProductImage
                product={{
                  id: category.id,
                  dbId: category.dbId,
                  name: category.name,
                  cat: category.name,
                  catSlug: category.id,
                  img: category.img,
                  imageUrl: category.imageUrl,
                  gallery: category.imageUrl ? [category.imageUrl] : [],
                  sizes: [],
                  blurb: category.blurb,
                  price: null,
                  featured: false,
                  active: true,
                }}
                alt={`${category.name}.`}
                sizes="(max-width:719px) 50vw, 22vw"
              />
              <span className="cat-name">{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section id="featured" className="section shop" aria-labelledby="featured-title">
        <div className="section-head reveal">
          <p className="eyebrow">From the shop</p>
          <h2 id="featured-title">Pieces by category</h2>
          <p className="section-lead">
            A short look at each collection. Every enquiry and cart order is sent on WhatsApp — there is no payment on this website.
          </p>
        </div>
        <div className="home-cats">
          {groups.map((group) => (
            <section key={group.category.id} aria-labelledby={`home-${group.category.id}`}>
              <div className="home-cat-head">
                <div>
                  <h3 id={`home-${group.category.id}`}>{group.category.name}</h3>
                  <p>
                    {group.total} {group.total === 1 ? "piece" : "pieces"}
                  </p>
                </div>
                <Link className="btn btn-line" href={`/shop?category=${group.category.id}`}>
                  See all
                </Link>
              </div>
              <div className="product-grid">
                {group.pieces.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section id="about-teaser" className="section about" aria-labelledby="about-teaser-title">
        <div className="about-inner">
          <div className="about-copy reveal">
            <p className="eyebrow">About us</p>
            <h2 id="about-teaser-title">{STORE.name}</h2>
            <p>
              We are a clothing store on Safidon Bypass Road, near Eklavya Stadium in Urban Estate, Jind, Haryana. Under one roof you can look through women’s ethnic wear — suits, sarees and lehengas — as well as kids wear, men’s wear, footwear and bangles.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-solid" href="/about">
                Read about us
              </Link>
            </div>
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
            <Link className="btn btn-line" href="/contact">
              Contact us
            </Link>
          </aside>
        </div>
      </section>

      <section className="visit-strip" aria-labelledby="visit-title">
        <div className="reveal">
          <h2 id="visit-title">Come and see the collection</h2>
          <p>{STORE.addressInline}. Open daily, {STORE.hours}.</p>
          <div className="hero-actions">
            <Link className="btn btn-solid" href="/contact">
              Contact us
            </Link>
            <a className="btn btn-line" href={MAPS_DIR} target="_blank" rel="noopener">
              Get directions
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
