import { trophies } from "../data";
import Reveal from "./Reveal";

export default function Trophies() {
  return (
    <section id="trophies" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-condensed text-sm font-semibold uppercase tracking-[0.4em] text-barca-gold">
            The trophy cabinet
          </p>
          <h2 className="mt-3 font-display text-4xl text-white sm:text-5xl md:text-6xl">
            <span className="text-gradient-gold">100+</span> official titles
          </h2>
          <p className="mt-4 text-white/55">
            The most successful club in Spanish football history — and one of the most decorated on
            earth.
          </p>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
          {trophies.map((t, i) => (
            <Reveal key={t.name} delay={(i % 3) as 0 | 1 | 2}>
              <div className="tilt group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 hover:border-barca-gold/40 hover:shadow-2xl hover:shadow-barca-gold/10">
                <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-barca-gold/10 blur-2xl opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="flex items-start justify-between">
                  <span className="text-3xl drop-shadow">{t.icon}</span>
                  <span className="font-condensed text-[10px] font-semibold uppercase tracking-[0.2em] text-barca-gold/80">
                    {t.note}
                  </span>
                </div>
                <div className="mt-5 font-display text-6xl leading-none text-gradient-gold">
                  {t.count}
                </div>
                <div className="mt-2 font-display text-lg leading-tight text-white">{t.name}</div>
                <div className="mt-1.5 text-xs leading-relaxed text-white/45">{t.years}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
