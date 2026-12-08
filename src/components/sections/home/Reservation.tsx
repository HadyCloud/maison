import { Emphasis } from "@/components/ui/Emphasis";
import { site } from "@/config/site";
import type { Dictionary } from "@/i18n";
import { ReservationFrame } from "./ReservationFrame";

/** Form colours, matched to this band: forest text and buttons on the paper-deep card. */
const LOOK = { accent: "2e431a", bg: "eae0cb", fg: "2e431a", radius: "6" };

/**
 * "Réserver" band before "Infos": the booking form of the reservations platform (HadyCloud/reservations),
 * in the visitor's language. Not rendered until NEXT_PUBLIC_RESERVATIONS_URL is set at build time.
 */
export function Reservation({ dict }: { dict: Dictionary }) {
  const base = site.reservations.url;
  if (!base) return null;
  let origin: string;
  try {
    origin = new URL(base).origin;
  } catch {
    return null;
  }
  const r = dict.reservation;
  const query = new URLSearchParams({
    embed: "1",
    lang: dict.lang,
    ...LOOK,
    font: dict.lang === "ar" ? "Noto Sans Arabic" : "Geist",
  });
  const src = `${base}/r/${site.reservations.slug}?${query.toString()}`;

  return (
    <section
      id="reserver"
      aria-labelledby="reserve-title"
      className="theme-paper relative bg-paper py-[clamp(2.5rem,5vw,4rem)] lg:py-24"
    >
      <div className="container-x grid gap-6 md:gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:pt-6">
          <p className="label mb-3 text-accent">{r.label}</p>
          <h2 id="reserve-title" className="display text-headline text-fg">
            <Emphasis text={r.title} />
          </h2>
          <p className="mt-4 max-w-md text-muted">{r.lead}</p>
          <ul className="mt-6 hidden flex-col gap-2 text-fg sm:flex">
            {r.points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <span aria-hidden="true" className="block size-1.5 shrink-0 rotate-45 bg-accent" />
                {point}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-[1.5rem] bg-paper-deep p-3 shadow-[0_1px_0_rgb(0_0_0/0.05)] sm:p-6 md:p-8">
          <ReservationFrame src={src} origin={origin} title={r.frameTitle} />
        </div>
      </div>
    </section>
  );
}
