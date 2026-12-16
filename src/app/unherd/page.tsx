import { Loader } from "./_components/chrome";
import { Stage } from "./_components/stage";

/** The home page is the film and nothing after it: it ends on "Got something big in mind?" and its button. */
export default function UnherdPage() {
  return (
    <>
      <Loader />
      <main>
        <Stage />
      </main>
    </>
  );
}
