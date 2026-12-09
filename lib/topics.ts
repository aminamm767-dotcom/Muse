// Topics — exactly one category per article, keyword-matched on the title.
export const TOPICS = [
  "Structures",
  "Bridges",
  "Buildings",
  "Roads and Highways",
  "Railways",
  "Tunnels",
  "Dams",
  "Foundations and Geotechnics",
  "Materials and Testing",
  "Construction Technology",
  "BIM",
  "Infrastructure",
  "Water and Drainage",
  "Earthquake Engineering",
  "Sustainability",
  "Innovation",
  "Morocco Projects",
  "Africa Projects",
  "Worldwide Projects",
  "Education and Careers",
] as const;

export function slugifyTopic(topic: string): string {
  return topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export function topicFromSlug(slug: string): string | undefined {
  return TOPICS.find((t) => slugifyTopic(t) === slug);
}

// Ordered keyword rules; first match wins. Checked against the title only.
const RULES: { topic: string; keywords: string[] }[] = [
  { topic: "Morocco Projects", keywords: ["morocco", "moroccan", "casablanca", "rabat", "marrakech", "tangier", "tanger", "fes", "agadir"] },
  { topic: "Africa Projects", keywords: ["africa", "african", "egypt", "nigeria", "kenya", "ethiopia", "ghana", "senegal", "algeria", "tunisia", "libya", "sudan", "angola", "zambia", "uganda"] },
  { topic: "Bridges", keywords: ["bridge", "viaduct", "overpass", "footbridge", "cable-stayed", "suspension bridge"] },
  { topic: "Tunnels", keywords: ["tunnel", "tunnelling", "tunneling", "boring machine", "tbms", "tbm "] },
  { topic: "Dams", keywords: ["dam", "reservoir", "hydroelectric", "hydropower"] },
  { topic: "Railways", keywords: ["rail", "railway", "railroad", "train", "metro", "light rail", "high-speed rail", "hs2"] },
  { topic: "Roads and Highways", keywords: ["road", "highway", "motorway", "pavement", "asphalt", "interchange", "dual carriageway"] },
  { topic: "Earthquake Engineering", keywords: ["earthquake", "seismic", "tremor", "quake"] },
  { topic: "Foundations and Geotechnics", keywords: ["foundation", "geotechnic", "piling", "pile ", "soil", "groundwork", "basement", "retaining wall", "excavation", "radier", "raft foundation"] },
  { topic: "Water and Drainage", keywords: ["water", "drainage", "sewer", "flood", "wastewater", "stormwater", "pipeline"] },
  { topic: "BIM", keywords: ["bim", "digital twin", "building information"] },
  { topic: "Materials and Testing", keywords: ["concrete", "cement", "steel", "timber", "material", "testing", "aggregate", "reinforcement", "rebar"] },
  { topic: "Sustainability", keywords: ["sustainab", "net zero", "carbon", "green building", "energy efficient", "recycle"] },
  { topic: "Construction Technology", keywords: ["robot", "3d print", "drone", "ai ", "artificial intelligence", "automation", "modular", "prefab"] },
  { topic: "Innovation", keywords: ["innovat", "breakthrough", "new technology", "startup"] },
  { topic: "Education and Careers", keywords: ["student", "career", "job", "degree", "university", "apprentice", "graduate", "training", "school"] },
  { topic: "Buildings", keywords: ["building", "tower", "skyscraper", "residential", "hospital", "school building", "office building", "housing", "apartment"] },
  { topic: "Structures", keywords: ["structure", "structural", "beam", "column", "frame", "stadium", "arena"] },
  { topic: "Infrastructure", keywords: ["infrastructure", "airport", "port", "harbour", "harbor", "public works"] },
];

export function categorise(title: string): string {
  const t = ` ${title.toLowerCase()} `;
  for (const rule of RULES) {
    if (rule.keywords.some((k) => t.includes(k))) return rule.topic;
  }
  return "Worldwide Projects";
}
