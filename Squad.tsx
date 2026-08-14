import { laMasiaGraduates, newSignings, squad } from "../data";
import Reveal from "./Reveal";

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export default function Squad() {
  return (
    <section id="squad" className="relative py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-condensed text-sm font-semibold uppercase tracking-[0.4em] text-barca-gold">
            The first team
          </p>
          <h2 className="mt-3 font-display text-4xl text-white sm:text-5xl md:text-6xl">
            A golden <span className="text-gradient-blaugrana">generation</span>
          </h2>
          <p className="mt-4 text-white/55">
            Hansi Flick's fearless side blends world-class veterans with the brightest young talent
            in world football.
          </p>
        </Reveal>

        {/* La Masia banner */}
        <Reveal className="mt-12">
          <div className="relative overflow-hidden rounded-3xl border border-barca-blue/30 bg-gradient-to-r from-barca-deep via-barca-blue/20 to-barca-garnet/20 p-6 sm:p-8">
            <div className="grain absolute inset-0 opacity-[0.06]" />
            <div className="relative">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-barca-gold/15 px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-[0.25em] text-barca-gold">
                  Made in La Masia
                </span>
                <span className="font-condensed text-sm uppercase tracking-[0.2em] text-white/60">
                  The world's greatest academy
                </span>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {laMasiaGraduates.map((g) => (
                  <span
                    key={g}
                    className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-white/80"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </Reveal>

        {/* Players */}
        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {squad.map((p, i) => (
            <Reveal key={p.name} delay={(i % 4) as 0 | 1 | 2 | 3}>
              <div className="tilt group relative h-full overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-5 hover:border-barca-blue/50 hover:shadow-xl hover:shadow-barca-blue/10">
                <span className="pointer-events-none absolute -right-2 -top-7 font-display text-[6rem] leading-none text-white/[0.05]">
                  {p.number ?? ""}
                </span>

                <div className="relative flex items-start justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-barca-blue to-barca-garnet text-lg font-bold text-white shadow-lg ${
                      p.star ? "ring-2 ring-barca-gold/70" : ""
                    }`}
                  >
                    {initials(p.name)}
                  </div>
                  <span className="text-2xl">{p.flag}</span>
                </div>

                <div className="relative mt-4">
                  <h3 className="font-display text-lg leading-tight text-white">{p.name}</h3>
                  <p className="mt-1 font-condensed text-sm uppercase tracking-[0.14em] text-white/50">
                    {p.role}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* New signings */}
        <Reveal className="mt-10">
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4 sm:px-6">
            <span className="font-condensed text-xs font-bold uppercase tracking-[0.25em] text-barca-gold">
              New arrivals
            </span>
            {newSignings.map((s) => (
              <span
                key={s.name}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/85"
              >
                <span>{s.flag}</span>
                {s.name}
                <span className="text-white/40">·</span>
                <span className="text-white/50">{s.role}</span>
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
