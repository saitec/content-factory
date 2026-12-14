import { FlockFilm } from "./_components/flock-film";
import { AsciiServices } from "./_components/ascii-services";
import { WorkHelix } from "./_components/work-helix";

/** Find the one in the flock, then what we make and the work. The footer waits under it. */
export default function HerdunherdHome() {
  return (
    <>
      <FlockFilm />

      <AsciiServices />

      <WorkHelix />
    </>
  );
}
