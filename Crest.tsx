import { type ReactNode, useId } from "react";

export default function Crest({ className = "" }: { className?: string }) {
  const uid = useId().replace(/[:]/g, "");
  const shield =
    "M60 6 C84 8 108 18 112 46 C115 70 114 92 108 108 C100 128 80 134 60 138 C40 134 20 128 12 108 C6 92 5 70 8 46 C12 18 36 8 60 6 Z";
  const inner =
    "M60 12 C81 14 102 23 106 47 C109 68 108 90 103 104 C96 122 78 128 60 132 C42 128 24 122 17 104 C12 90 11 68 14 47 C18 23 39 14 60 12 Z";

  const senyera: ReactNode[] = [];
  for (let i = 0; i < 4; i++) {
    senyera.push(
      <rect key={i} x={60 + 5.75 + i * 11.5} y={12} width={5.75} height={54} fill="#c8102e" />
    );
  }

  const blaugrana = ["#004d98", "#a50044", "#004d98", "#a50044", "#004d98"];
  const blaugranaRects = blaugrana.map((color, i) => (
    <rect key={i} x={14 + i * 18.4} y={66} width={18.4} height={66} fill={color} />
  ));

  return (
    <svg viewBox="0 0 120 140" className={className} role="img" aria-label="FC Barcelona crest">
      <defs>
        <clipPath id={uid}>
          <path d={inner} />
        </clipPath>
      </defs>

      {/* Outer border band */}
      <path d={shield} fill="#0a2a52" stroke="#edbb00" strokeWidth={3} />

      <g clipPath={`url(#${uid})`}>
        {/* Top-left: white + St George cross */}
        <rect x={14} y={12} width={46} height={54} fill="#ffffff" />
        <rect x={33} y={16} width={8} height={46} fill="#c8102e" />
        <rect x={16} y={35} width={42} height={8} fill="#c8102e" />

        {/* Top-right: Senyera (gold + 4 red bars) */}
        <rect x={60} y={12} width={46} height={54} fill="#edbb00" />
        {senyera}

        {/* Bottom: blaugrana stripes */}
        {blaugranaRects}

        {/* Football */}
        <circle cx={60} cy={99} r={13.5} fill="#ffffff" stroke="#0a2a52" strokeWidth={1.6} />
        <circle cx={60} cy={99} r={4.2} fill="#0a2a52" />
        <path
          d="M60 85.5 L54.5 90.5 M60 85.5 L65.5 90.5 M60 112.5 L54.5 107.5 M60 112.5 L65.5 107.5 M46.5 99 L53 95.8 M46.5 99 L53 102.2 M73.5 99 L67 95.8 M73.5 99 L67 102.2"
          stroke="#0a2a52"
          strokeWidth={1.4}
          fill="none"
        />
      </g>
    </svg>
  );
}
