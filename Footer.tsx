import { club } from "../data";
import Crest from "./Crest";

const quickLinks = [
  { href: "#history", label: "History" },
  { href: "#trophies", label: "Trophies" },
  { href: "#squad", label: "Squad" },
  { href: "#legends", label: "Legends" },
  { href: "#stadium", label: "Stadium" },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-ink">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-40 w-[40rem] -translate-x-1/2 rounded-full bg-barca-blue/15 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <Crest className="h-14 w-12" />
              <div>
                <div className="font-display text-xl tracking-wide text-white">FC BARCELONA</div>
                <div className="font-condensed text-xs font-semibold uppercase tracking-[0.3em] text-barca-gold">
                  Més que un club
                </div>
              </div>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              More than a club. The heartbeat of Barcelona since {club.founded} — a symbol of
              Catalonian identity, style and sporting excellence.
            </p>
          </div>

          <div>
            <h4 className="font-condensed text-sm font-bold uppercase tracking-[0.25em] text-white/80">
              Explore
            </h4>
            <ul className="mt-5 space-y-3">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-sm text-white/55 transition-colors hover:text-barca-gold"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-condensed text-sm font-bold uppercase tracking-[0.25em] text-white/80">
              The club
            </h4>
            <ul className="mt-5 space-y-3 text-sm text-white/55">
              <li>
                <span className="text-white/35">President · </span>
                {club.president}
              </li>
              <li>
                <span className="text-white/35">Head coach · </span>
                {club.headCoach}
              </li>
              <li>
                <span className="text-white/35">Stadium · </span>
                {club.stadium}
              </li>
              <li>
                <span className="text-white/35">Anthem · </span>
                {club.anthem}
              </li>
              <li>
                <span className="text-white/35">Members · </span>
                {club.members}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center gap-3 border-t border-white/10 pt-8 text-center">
          <p className="font-condensed text-lg font-semibold uppercase tracking-[0.3em] text-white/70">
            Visca el Barça · Visca Catalunya
          </p>
          <p className="text-xs text-white/35">
            An unofficial fan tribute to FC Barcelona. All information sourced from public club
            history and records. © {new Date().getFullYear()} · Força Barça.
          </p>
        </div>
      </div>
    </footer>
  );
}
