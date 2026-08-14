import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import History from "./components/History";
import Trophies from "./components/Trophies";
import Squad from "./components/Squad";
import Legends from "./components/Legends";
import Stadium from "./components/Stadium";
import Footer from "./components/Footer";
import { heroStats } from "./data";

function StatsBand() {
  return (
    <section className="relative border-b border-white/10 bg-ink">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-barca-gold/50 to-transparent" />
      <div className="mx-auto grid max-w-7xl grid-cols-2 sm:grid-cols-3 md:grid-cols-6">
        {heroStats.map((s) => (
          <div
            key={s.label}
            className="group flex flex-col items-center gap-1.5 border-b border-white/5 px-4 py-8 text-center transition-colors hover:bg-white/[0.03]"
          >
            <span className="font-display text-3xl text-white transition-colors group-hover:text-barca-gold sm:text-4xl">
              {s.value}
            </span>
            <span className="font-condensed text-[11px] uppercase tracking-[0.22em] text-white/45">
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

function Marquee() {
  const items = [
    "Més que un club",
    "Visca el Barça",
    "Est. 1899",
    "La Masia",
    "5× Champions League",
    "29× La Liga",
    "32× Copa del Rey",
    "Spotify Camp Nou",
  ];
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-b border-white/10 bg-ink py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink to-transparent" />
      <div className="flex w-max animate-marquee">
        {row.map((t, i) => (
          <span
            key={i}
            className="flex items-center gap-10 px-5 font-condensed text-lg font-semibold uppercase tracking-[0.2em] text-white/60"
          >
            {t}
            <span className="text-barca-gold">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen bg-ink text-white antialiased">
      <Navbar />
      <main>
        <Hero />
        <StatsBand />
        <Marquee />
        <History />
        <Trophies />
        <Squad />
        <Legends />
        <Stadium />
      </main>
      <Footer />
    </div>
  );
}
