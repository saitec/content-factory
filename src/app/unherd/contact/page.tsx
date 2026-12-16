import type { Metadata } from "next";
import { ConnectForm } from "../../herdunherd/_components/connect-form";
import { brand } from "../_brand";
import { Footer } from "../_components/footer";

export const metadata: Metadata = {
  title: { absolute: `Get in touch: ${brand.name}` },
  description: `Drop ${brand.name} your request and we'll get back to you.`,
};

export default function ContactPage() {
  return (
    <>
      <main>
        <section className="talk" aria-labelledby="talk-h">
          <div className="talk-head">
            <h1 id="talk-h" className="h">
              Get in
              <br />
              touch
            </h1>
            <p className="talk-sub">Drop your request and we&apos;ll get back to you within a working day.</p>
            <a className="talk-mail" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
          </div>
          <ConnectForm />
        </section>
      </main>
      <Footer />
    </>
  );
}
