export type Player = {
  name: string;
  role: string;
  number?: number;
  country: string;
  flag: string;
  star?: boolean;
  tagline?: string;
};

export type Trophy = {
  name: string;
  count: number;
  years: string;
  note: string;
  icon: string;
};

export type Milestone = {
  year: string;
  title: string;
  text: string;
};

export const club = {
  name: "FC Barcelona",
  nickname: "Barça",
  motto: "Més que un club",
  founded: 1899,
  city: "Barcelona · Catalonia · Spain",
  stadium: "Spotify Camp Nou",
  president: "Joan Laporta",
  headCoach: "Hansi Flick",
  anthem: "Cant del Barça",
  members: "140,000+",
};

export const heroStats = [
  { value: "1899", label: "Founded" },
  { value: "5", label: "Champions League" },
  { value: "29", label: "La Liga titles" },
  { value: "32", label: "Copa del Rey" },
  { value: "105k", label: "Stadium capacity" },
  { value: "140k+", label: "Club members" },
];

export const trophies: Trophy[] = [
  {
    name: "UEFA Champions League",
    count: 5,
    years: "1992 · 2006 · 2009 · 2011 · 2015",
    note: "Kings of Europe",
    icon: "🏆",
  },
  {
    name: "La Liga",
    count: 29,
    years: "Most recent: 2025–26",
    note: "Record winners",
    icon: "👑",
  },
  {
    name: "Copa del Rey",
    count: 32,
    years: "All-time record holders",
    note: "Spanish cup royalty",
    icon: "🥇",
  },
  {
    name: "Supercopa de España",
    count: 16,
    years: "Record holders",
    note: "Spanish Super Cup",
    icon: "⚡",
  },
  {
    name: "FIFA Club World Cup",
    count: 3,
    years: "2009 · 2011 · 2015",
    note: "World champions",
    icon: "🌍",
  },
  {
    name: "UEFA Super Cup",
    count: 5,
    years: "1992 · 1997 · 2009 · 2011 · 2015",
    note: "Continental supremacy",
    icon: "🌟",
  },
  {
    name: "UEFA Cup Winners' Cup",
    count: 4,
    years: "Record holders",
    note: "European pedigree",
    icon: "🏅",
  },
  {
    name: "Inter-Cities Fairs Cup",
    count: 3,
    years: "Record holders",
    note: "Continental pioneers",
    icon: "🔶",
  },
];

export const timeline: Milestone[] = [
  {
    year: "1899",
    title: "The Birth of Barça",
    text: "FC Barcelona is founded on 29 November by Swiss entrepreneur Joan Gamper and a group of Catalan, Swiss and English footballers. From day one, the club is more than football — it becomes a symbol of Catalan identity.",
  },
  {
    year: "1957",
    title: "Camp Nou Opens",
    text: "The club inaugurates Camp Nou, which grows into one of the most iconic football cathedrals on earth — the largest stadium in Europe.",
  },
  {
    year: "1992",
    title: "First European Cup",
    text: "Johan Cruyff's legendary 'Dream Team' wins the club's first European Cup at Wembley, sealed by Ronald Koeman's free-kick against Sampdoria.",
  },
  {
    year: "2009",
    title: "The Sextuple",
    text: "Pep Guardiola's side makes history, becoming the first club ever to win six trophies in a single calendar year — La Liga, Copa del Rey, Champions League, Supercopa, UEFA Super Cup and Club World Cup.",
  },
  {
    year: "2011",
    title: "Peak Guardiola",
    text: "Barça win another Champions League playing some of the most beautiful football ever seen — a team widely regarded as one of the greatest of all time.",
  },
  {
    year: "2015",
    title: "A Second Treble",
    text: "Under Luis Enrique and the MSN trio of Messi, Suárez and Neymar, Barça become the first European club in history to win the continental treble twice.",
  },
  {
    year: "2024",
    title: "A New Era",
    text: "Hansi Flick takes charge and a golden La Masia generation explodes onto the scene — Lamine Yamal, Pau Cubarsí, Gavi and Pedri lead a fearless young Barça.",
  },
  {
    year: "2025",
    title: "Treble & Return Home",
    text: "Barça win La Liga, the Copa del Rey and the Supercopa de España — and return to a reimagined Spotify Camp Nou as the rebuild nears completion.",
  },
];

export const squad: Player[] = [
  { name: "Marc-André ter Stegen", role: "Goalkeeper", number: 1, country: "Germany", flag: "🇩🇪" },
  { name: "Pau Cubarsí", role: "Centre-Back", number: 2, country: "Spain", flag: "🇪🇸", star: true },
  { name: "Alejandro Balde", role: "Left-Back", number: 3, country: "Spain", flag: "🇪🇸" },
  { name: "Ronald Araújo", role: "Centre-Back", number: 4, country: "Uruguay", flag: "🇺🇾" },
  { name: "Gavi", role: "Midfielder", number: 6, country: "Spain", flag: "🇪🇸", star: true },
  { name: "Ferran Torres", role: "Forward", number: 7, country: "Spain", flag: "🇪🇸" },
  { name: "Pedri", role: "Midfielder", number: 8, country: "Spain", flag: "🇪🇸", star: true },
  { name: "Robert Lewandowski", role: "Striker", number: 9, country: "Poland", flag: "🇵🇱" },
  { name: "Lamine Yamal", role: "Winger", number: 10, country: "Spain", flag: "🇪🇸", star: true },
  { name: "Raphinha", role: "Winger", number: 11, country: "Brazil", flag: "🇧🇷" },
  { name: "Frenkie de Jong", role: "Midfielder", number: 21, country: "Netherlands", flag: "🇳🇱" },
  { name: "Jules Koundé", role: "Defender", number: 23, country: "France", flag: "🇫🇷" },
  { name: "Dani Olmo", role: "Attacking Midfielder", country: "Spain", flag: "🇪🇸" },
  { name: "Fermín López", role: "Midfielder", country: "Spain", flag: "🇪🇸" },
  { name: "Marc Casadó", role: "Defensive Midfielder", country: "Spain", flag: "🇪🇸" },
  { name: "Andreas Christensen", role: "Centre-Back", country: "Denmark", flag: "🇩🇰" },
];

export const newSignings = [
  { name: "Marcus Rashford", role: "Forward", country: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
  { name: "Joan García", role: "Goalkeeper", country: "Spain", flag: "🇪🇸" },
  { name: "Roony Bardghji", role: "Winger", country: "Sweden", flag: "🇸🇪" },
];

export const legends: Player[] = [
  { name: "Lionel Messi", role: "Forward", country: "Argentina", flag: "🇦🇷", tagline: "672 goals · 35 trophies" },
  { name: "Johan Cruyff", role: "Forward & Coach", country: "Netherlands", flag: "🇳🇱", tagline: "The Dream Team architect" },
  { name: "Ronaldinho", role: "Forward", country: "Brazil", flag: "🇧🇷", tagline: "The smile of football" },
  { name: "Xavi Hernández", role: "Midfielder", country: "Spain", flag: "🇪🇸", tagline: "The metronome" },
  { name: "Andrés Iniesta", role: "Midfielder", country: "Spain", flag: "🇪🇸", tagline: "The artist" },
  { name: "Carles Puyol", role: "Defender", country: "Spain", flag: "🇪🇸", tagline: "The warrior captain" },
  { name: "Ronald Koeman", role: "Defender", country: "Netherlands", flag: "🇳🇱", tagline: "1992 Wembley hero" },
  { name: "Hristo Stoichkov", role: "Forward", country: "Bulgaria", flag: "🇧🇬", tagline: "The dagger" },
  { name: "Rivaldo", role: "Forward", country: "Brazil", flag: "🇧🇷", tagline: "The magician" },
  { name: "Samuel Eto'o", role: "Forward", country: "Cameroon", flag: "🇨🇲", tagline: "The striker" },
  { name: "Sergio Busquets", role: "Midfielder", country: "Spain", flag: "🇪🇸", tagline: "The silent genius" },
  { name: "Gerard Piqué", role: "Defender", country: "Spain", flag: "🇪🇸", tagline: "The president-to-be" },
];

export const stadiumFacts = [
  { label: "Opened", value: "1957" },
  { label: "Final capacity", value: "≈105,000" },
  { label: "Largest in", value: "Europe" },
  { label: "Renovation", value: "Espai Barça" },
  { label: "Investment", value: "€1.6 billion" },
  { label: "Architect", value: "Nikken Sekkei" },
  { label: "Solar roof", value: "50,000 m²" },
  { label: "Returned home", value: "Nov 2025" },
];

export const laMasiaGraduates = [
  "Lionel Messi",
  "Xavi",
  "Andrés Iniesta",
  "Carles Puyol",
  "Sergio Busquets",
  "Pep Guardiola",
  "Gerard Piqué",
  "Víctor Valdés",
  "Gavi",
  "Lamine Yamal",
  "Pau Cubarsí",
  "Alejandro Balde",
];
