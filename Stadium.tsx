import { club, stadiumFacts } from "../data";
import Reveal from "./Reveal";

const stadiumImage =
  "https://images.pexels.com/photos/36862525/pexels-photo-36862525.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1600";

export default function Stadium() {
  return (
    <section id="stadium" className="relative overflow-hidden py-24 md:py-32">
      {/* Background */}
      <div className="absolute inset-0">
        <img
          src={stadiumImage}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/85 to-ink" />
        <div className="absolute inset-0 bg-barca-deep/45" />
      </div>

      <div className="relative mx-auto max-w-7xl px-5 md:px-8">
        <Reveal className="max-w-2xl">
          <p className="font-condensed text-sm font-semibold uppercase tracking-[0.4em] text-barca-gold">
            Our home
          </p>
          <h2 className="mt-3 font-display text-4xl text-white sm:text-5xl md:text-6xl">
            Spotify <span className="text-gradient-blaugrana">Camp Nou</span>
          </h2>
          <p className="mt-4 text-white/65">
            Opened in 1957, the Camp Nou is being reborn as the largest and most advanced stadium in
            Europe. The €1.6 billion “Espai Barça” renovation will lift capacity to around 105,000
            and crown the arena with a 50,000 m² photovoltaic roof.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
          {stadiumFacts.map((f, i) => (
            <Reveal key={f.label} delay={(i % 4) as 0 | 1 | 2 | 3}>
              <div className="glass rounded-2xl p-5 text-center">
                <div className="font-display text-2xl text-white sm:text-3xl">{f.value}</div>
                <div className="mt-2 font-condensed text-xs uppercase tracking-[0.2em] text-white/55">
                  {f.label}
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8">
          <p className="text-center font-condensed text-sm uppercase tracking-[0.25em] text-white/45">
            {club.stadium} · {club.city}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
