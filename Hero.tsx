import FootballScene from "../three/FootballScene";

export default function Hero() {
  return (
    <section id="top" className="relative min-h-screen w-full overflow-hidden">
      {/* Ambient blaugrana glows */}
      <div className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute -left-40 top-10 h-[32rem] w-[32rem] rounded-full bg-barca-blue/25 blur-[120px]" />
        <div className="absolute -right-40 bottom-10 h-[32rem] w-[32rem] rounded-full bg-barca-garnet/25 blur-[120px]" />
        <div className="absolute left-1/2 top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-barca-deep/40 blur-[100px]" />
        <div className="grain absolute inset-0 opacity-[0.07]" />
      </div>

      <div className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-6 px-5 pb-16 pt-28 md:grid-cols-2 md:gap-4 md:px-8 md:pt-24">
        {/* Text */}
        <div className="pointer-events-none text-center md:text-left">
          <p className="mb-5 font-condensed text-xs font-semibold uppercase tracking-[0.5em] text-barca-gold sm:text-sm">
            Est. 1899 · Barcelona · Catalunya
          </p>

          <h1 className="font-display leading-[0.85]">
            <span className="block text-5xl text-white/90 sm:text-6xl lg:text-7xl">FC</span>
            <span className="text-gradient-blaugrana block text-[clamp(3rem,10vw,7.25rem)]">
              BARCELONA
            </span>
          </h1>

          <p className="mt-6 font-condensed text-2xl font-semibold uppercase tracking-[0.35em] text-white/85 sm:text-3xl">
            Més que <span className="text-barca-gold">un club</span>
          </p>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base md:mx-0">
            More than a club. More than a team. A way of understanding life — driven by La Masia
            talent, Catalonian pride and the most beautiful football ever played.
          </p>

          <div className="pointer-events-auto mt-9 flex flex-wrap items-center justify-center gap-4 md:justify-start">
            <a
              href="#history"
              className="rounded-full bg-gradient-to-r from-barca-gold to-barca-gold-light px-8 py-3.5 font-condensed text-base font-bold uppercase tracking-[0.15em] text-ink shadow-lg shadow-barca-gold/25 transition-transform hover:scale-[1.04]"
            >
              Explore the club
            </a>
            <a
              href="#trophies"
              className="rounded-full border border-white/25 bg-white/5 px-8 py-3.5 font-condensed text-base font-bold uppercase tracking-[0.15em] text-white backdrop-blur transition-colors hover:border-barca-garnet/60 hover:bg-barca-garnet/20"
            >
              View trophies
            </a>
          </div>
        </div>

        {/* 3D ball */}
        <div className="relative h-[42vh] min-h-[320px] md:h-[78vh]">
          <FootballScene />
          <div className="pointer-events-none absolute bottom-2 left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-condensed text-[11px] uppercase tracking-[0.3em] text-white/35 md:block">
            Drag to rotate · Move to explore
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div className="pointer-events-none absolute bottom-5 left-1/2 z-10 -translate-x-1/2">
        <div className="flex h-9 w-6 items-start justify-center rounded-full border border-white/25 p-1.5">
          <span className="h-2 w-1 animate-bounce rounded-full bg-barca-gold" />
        </div>
      </div>
    </section>
  );
}
