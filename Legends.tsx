import { legends } from "../data";
import Reveal from "./Reveal";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function Legends() {
  return (
    <section id="legends" className="relative py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute right-0 top-20 h-80 w-80 rounded-full bg-barca-gold/10 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-condensed text-sm font-semibold uppercase tracking-[0.4em] text-barca-gold">
            Hall of immortals
          </p>
          <h2 className="mt-3 font-display text-4xl text-white sm:text-5xl md:text-6xl">
            The legends of <span className="text-gradient-gold">Barça</span>
          </h2>
          <p className="mt-4 text-white/55">
            Icons who wore the blaugrana and changed the game forever.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {legends.map((l, i) => (
            <Reveal key={l.name} delay={(i % 4) as 0 | 1 | 2 | 3}>
              <div className="tilt group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent p-5 hover:border-barca-gold/40 hover:shadow-xl hover:shadow-barca-gold/10">
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-barca-gold to-barca-garnet text-lg font-bold text-ink shadow-lg">
                    {initials(l.name)}
                  </div>
                  <span className="text-2xl">{l.flag}</span>
                </div>
                <h3 className="mt-4 font-display text-lg leading-tight text-white">{l.name}</h3>
                <p className="mt-1 font-condensed text-sm uppercase tracking-[0.14em] text-barca-gold/80">
                  {l.role}
                </p>
                {l.tagline && (
                  <p className="mt-2 text-sm italic leading-snug text-white/45">“{l.tagline}”</p>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
