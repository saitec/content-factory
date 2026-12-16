import { ConnectForm } from "../herdunherd/_components/connect-form";
import { brand } from "./_brand";
import { Loader } from "./_components/chrome";
import { Stage } from "./_components/stage";

export default function UnherdPage() {
  return (
    <>
      <Loader />
      <main>
        <Stage />

        <section className="talk" id="talk" aria-labelledby="talk-h">
          <div className="talk-head">
            <h2 id="talk-h" className="h h-xxl">
              Get in
              <br />
              touch
            </h2>
            <p className="cap">Drop your request and we&apos;ll get back to you.</p>
            <a className="talk-mail" href={`mailto:${brand.email}`}>
              {brand.email}
            </a>
          </div>
          <ConnectForm />
        </section>
      </main>
    </>
  );
}
