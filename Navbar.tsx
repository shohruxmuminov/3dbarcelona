import { useEffect, useState } from "react";
import Crest from "./Crest";

const links = [
  { href: "#history", label: "History" },
  { href: "#trophies", label: "Trophies" },
  { href: "#squad", label: "Squad" },
  { href: "#legends", label: "Legends" },
  { href: "#stadium", label: "Stadium" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled ? "glass py-2 shadow-lg shadow-black/30" : "py-4"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8">
        <a href="#top" className="group flex items-center gap-3">
          <Crest className="h-11 w-10 drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] transition-transform group-hover:scale-105" />
          <div className="leading-none">
            <span className="font-display text-lg tracking-wide text-white">FC BARCELONA</span>
            <span className="mt-1 block font-condensed text-[10px] font-semibold uppercase tracking-[0.32em] text-barca-gold">
              Més que un club
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="font-condensed text-sm font-semibold uppercase tracking-[0.18em] text-white/70 transition-colors hover:text-barca-gold"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-white/10 lg:hidden"
        >
          <span className={`h-0.5 w-5 bg-white transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`h-0.5 w-5 bg-white transition-opacity ${open ? "opacity-0" : ""}`} />
          <span className={`h-0.5 w-5 bg-white transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </div>

      {open && (
        <nav className="glass mx-5 mt-3 flex flex-col gap-1 rounded-2xl p-3 lg:hidden">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-3 font-condensed text-base font-semibold uppercase tracking-[0.18em] text-white/80 transition-colors hover:bg-white/5 hover:text-barca-gold"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
