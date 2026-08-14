import { timeline } from "../data";
import Reveal from "./Reveal";

export default function History() {
  return (
    <section id="history" className="relative py-24 md:py-32">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-full w-px bg-gradient-to-b from-transparent via-white/10 to-transparent" />
      </div>

      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-condensed text-sm font-semibold uppercase tracking-[0.4em] text-barca-gold">
            Since 1899
          </p>
          <h2 className="mt-3 font-display text-4xl text-white sm:text-5xl md:text-6xl">
            A legacy of <span className="text-gradient-blaugrana">greatness</span>
          </h2>
          <p className="mt-4 text-white/55">
            From a small gathering of pioneers to the most decorated club in Spain — the story of
            Barça is the story of football itself.
          </p>
        </Reveal>

        <div className="relative mt-16">
          {/* Timeline line */}
          <span className="absolute left-4 top-0 h-full w-px bg-gradient-to-b from-barca-blue via-barca-garnet to-transparent md:left-1/2 md:-translate-x-1/2" />

          {timeline.map((m, i) => {
            const isLeft = i % 2 === 0;
            return (
              <Reveal
                key={m.year}
                delay={(i % 2) as 0 | 1}
                className={`relative flex items-start gap-6 pb-12 pl-10 last:pb-0 md:pl-0 ${
                  isLeft ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                <span className="absolute left-4 top-2 h-4 w-4 -translate-x-1/2 rounded-full border-2 border-barca-gold bg-ink shadow-[0_0_14px_rgba(237,187,0,0.6)] md:left-1/2" />

                <div
                  className={`md:w-1/2 ${isLeft ? "md:pr-16 md:text-right" : "md:pl-16"}`}
                >
                  <span className="font-display text-4xl leading-none text-barca-gold/90 sm:text-5xl">
                    {m.year}
                  </span>
                  <h3 className="mt-3 font-display text-2xl tracking-wide text-white sm:text-3xl">
                    {m.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/60 sm:text-base">
                    {m.text}
                  </p>
                </div>

                <div className="hidden md:block md:w-1/2" />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
