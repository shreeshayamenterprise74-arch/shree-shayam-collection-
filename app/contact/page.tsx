import type { Metadata } from "next";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { GREETING, GREETING_TEXT, MAPS_DIR, MAPS_EMBED, STORE, TEL, displayPhone } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Contact Us | Shree Shayam Collection, Jind" },
  description:
    "Visit Shree Shayam Collection Enterprises at Eklavya Stadium, Safidon Bypass Road, Urban Estate, Jind, Haryana 126102. Open daily 9 AM–8 PM. Get directions, call, or enquire on WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <section className="section page-intro" aria-labelledby="contact-title">
        <p className="eyebrow">Contact us</p>
        <h1 id="contact-title">Come in, or send a message</h1>
        <p className="lede">
          Visit the store near Eklavya Stadium, or send a WhatsApp message. We will confirm availability and the price with you.
        </p>
      </section>
      <section className="section contact" aria-label="Address and map">
        <div className="contact-grid">
          <div className="contact-copy reveal">
            <address className="contact-address">
              {STORE.name}
              <br />
              Eklavya Stadium, Safidon Bypass Rd
              <br />
              Urban Estate, Jind, Haryana 126102
            </address>
            <ul className="contact-list">
              <li>
                <span>Hours</span>
                <strong>{STORE.hoursShort}</strong>
              </li>
              <li>
                <span>WhatsApp</span>
                <strong>
                  <WhatsAppLink href={GREETING} message={GREETING_TEXT}>
                    {displayPhone()}
                  </WhatsAppLink>
                </strong>
              </li>
            </ul>
            <div className="hero-actions">
              <WhatsAppLink className="btn btn-solid" href={GREETING} message={GREETING_TEXT}>
                Enquire on WhatsApp
              </WhatsAppLink>
              <a className="btn btn-line" href={TEL}>
                Call
              </a>
              <a className="btn btn-line" href={MAPS_DIR} target="_blank" rel="noopener">
                Get directions
              </a>
            </div>
          </div>
          <div className="map-wrap reveal">
            <iframe
              title="Map of Shree Shayam Collection near Eklavya Stadium, Jind"
              src={MAPS_EMBED}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>
    </>
  );
}
