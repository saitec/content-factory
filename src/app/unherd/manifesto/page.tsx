import type { Metadata } from "next";
import Link from "next/link";
import { brand } from "../_brand";
import { Manifesto } from "../_components/manifesto";

export const metadata: Metadata = {
  title: { absolute: `Manifesto: ${brand.name}` },
  description: `What ${brand.name} believes: remember everything, think big, be the elephant in the room.`,
};

export default function ManifestoPage() {
  return (
    <main>
      <Manifesto />
      <section className="next" aria-labelledby="next-h">
        <h2 id="next-h" className="h h-xxl">
          Got something
          <br />
          big in mind?
        </h2>
        <Link className="btn" href={`${brand.home}#talk`}>
          <span>Get in touch</span>
          <span aria-hidden>→</span>
        </Link>
      </section>
    </main>
  );
}
