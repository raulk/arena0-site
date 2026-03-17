import type { FontMeta } from "../types";

const CACHE_KEY = "gf_catalog_v1";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

let catalogCache: FontMeta[] | null = null;

interface GfApiFont {
  family: string;
  category: string;
  subsets: string[];
  axes?: Array<{ tag: string; start: number; end: number }>;
}

// Curated list of popular variable Google Fonts with axis ranges
export const BUNDLED_FONTS: FontMeta[] = [
  { family: "Outfit", category: "sans-serif", axes: { wght: [100, 900] } },
  { family: "Inter", category: "sans-serif", axes: { wght: [100, 900], opsz: [14, 32], slnt: [-10, 0] } },
  { family: "Recursive", category: "sans-serif", axes: { wght: [300, 1000], CASL: [0, 1], CRSV: [0, 1], MONO: [0, 1], slnt: [-15, 0] } },
  { family: "Geist", category: "sans-serif", axes: { wght: [100, 900] } },
  { family: "Geist Mono", category: "monospace", axes: { wght: [100, 900] } },
  { family: "JetBrains Mono", category: "monospace", axes: { wght: [100, 800] } },
  { family: "Fira Code", category: "monospace", axes: { wght: [300, 700] } },
  { family: "Source Code Pro", category: "monospace", axes: { wght: [200, 900] } },
  { family: "Space Grotesk", category: "sans-serif", axes: { wght: [300, 700] } },
  { family: "Space Mono", category: "monospace", axes: {} },
  { family: "Cabinet Grotesk", category: "sans-serif", axes: { wght: [100, 900] } },
  { family: "Satoshi", category: "sans-serif", axes: { wght: [300, 900] } },
  { family: "Sora", category: "sans-serif", axes: { wght: [100, 800] } },
  { family: "Plus Jakarta Sans", category: "sans-serif", axes: { wght: [200, 800] } },
  { family: "DM Sans", category: "sans-serif", axes: { wght: [100, 1000], opsz: [9, 40] } },
  { family: "DM Mono", category: "monospace", axes: { wght: [300, 500] } },
  { family: "Manrope", category: "sans-serif", axes: { wght: [200, 800] } },
  { family: "Work Sans", category: "sans-serif", axes: { wght: [100, 900] } },
  { family: "Rubik", category: "sans-serif", axes: { wght: [300, 900] } },
  { family: "Nunito", category: "sans-serif", axes: { wght: [200, 1000] } },
  { family: "Lora", category: "serif", axes: { wght: [400, 700] } },
  { family: "Playfair Display", category: "serif", axes: { wght: [400, 900] } },
  { family: "Fraunces", category: "serif", axes: { wght: [100, 900], opsz: [9, 144], SOFT: [0, 100], WONK: [0, 1] } },
  { family: "Instrument Serif", category: "serif", axes: {} },
  { family: "IBM Plex Sans", category: "sans-serif", axes: { wght: [100, 700] } },
  { family: "IBM Plex Mono", category: "monospace", axes: { wght: [100, 700] } },
  { family: "Inconsolata", category: "monospace", axes: { wght: [200, 900], wdth: [50, 200] } },
  { family: "Bricolage Grotesque", category: "sans-serif", axes: { wght: [200, 800], wdth: [75, 100], opsz: [12, 96] } },
  { family: "Instrument Sans", category: "sans-serif", axes: { wght: [400, 700] } },
  { family: "General Sans", category: "sans-serif", axes: { wght: [200, 700] } },
  { family: "Archivo", category: "sans-serif", axes: { wght: [100, 900], wdth: [62, 125] } },
  { family: "Epilogue", category: "sans-serif", axes: { wght: [100, 900] } },
  { family: "Urbanist", category: "sans-serif", axes: { wght: [100, 900] } },
  { family: "Red Hat Display", category: "sans-serif", axes: { wght: [300, 900] } },
  { family: "Red Hat Mono", category: "monospace", axes: { wght: [300, 700] } },
  { family: "Anybody", category: "sans-serif", axes: { wght: [100, 900], wdth: [50, 150] } },
  { family: "League Spartan", category: "sans-serif", axes: { wght: [100, 900] } },
  { family: "Cormorant", category: "serif", axes: { wght: [300, 700] } },
  { family: "Bodoni Moda", category: "serif", axes: { wght: [400, 900], opsz: [6, 96] } },
  { family: "Lexend", category: "sans-serif", axes: { wght: [100, 900] } },
];

export async function fetchFontCatalog(): Promise<FontMeta[]> {
  if (catalogCache) return catalogCache;

  // Check localStorage cache
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) {
      const { ts, data } = JSON.parse(raw) as { ts: number; data: FontMeta[] };
      if (Date.now() - ts < CACHE_TTL_MS) {
        catalogCache = data;
        return data;
      }
    }
  } catch { /* corrupted cache — ignore */ }

  const apiKey = (import.meta.env as Record<string, string | undefined>).VITE_GOOGLE_FONTS_API_KEY;
  if (!apiKey) {
    catalogCache = BUNDLED_FONTS;
    return BUNDLED_FONTS;
  }

  try {
    const url = `https://www.googleapis.com/webfonts/v1/webfonts?key=${apiKey}&sort=popularity&capability=WOFF2`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = (await res.json()) as { items: GfApiFont[] };

    const fonts: FontMeta[] = json.items
      .filter((f) => f.subsets.includes("latin"))
      .map((f) => ({
        family: f.family,
        category: f.category,
        axes: f.axes
          ? Object.fromEntries(
              f.axes.map((a) => [a.tag, [a.start, a.end] as [number, number]]),
            )
          : {},
      }));

    catalogCache = fonts;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: fonts }));
    } catch { /* storage quota exceeded — ignore */ }
    return fonts;
  } catch {
    catalogCache = BUNDLED_FONTS;
    return BUNDLED_FONTS;
  }
}

const loadedPreviews = new Set<string>();

export function loadFontPreview(family: string): void {
  if (loadedPreviews.has(family)) return;
  loadedPreviews.add(family);
  const text = encodeURIComponent(family);
  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400&text=${text}&display=swap`;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  document.head.appendChild(link);
}

const loadedFonts = new Set<string>();

export async function loadFont(
  family: string,
  axes?: Record<string, [number, number]>,
): Promise<void> {
  if (loadedFonts.has(family)) return;

  // Build Google Fonts v2 URL
  // Format: family=Name:axisTag1,axisTag2@range1..range2
  const axisTags = axes && Object.keys(axes).length > 0
    ? Object.keys(axes).sort().join(",")
    : "wght";
  const axisRanges = axes && Object.keys(axes).length > 0
    ? Object.keys(axes).sort().map((k) => {
        const [min, max] = axes[k];
        return min === max ? `${min}` : `${min}..${max}`;
      }).join(",")
    : "100..900";

  const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:${axisTags}@${axisRanges}&display=swap`;

  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  document.head.appendChild(link);

  loadedFonts.add(family);

  await document.fonts.ready;
}

export function searchFonts(query: string, catalog: FontMeta[] = BUNDLED_FONTS): FontMeta[] {
  if (!query) return catalog.slice(0, 50);
  const lower = query.toLowerCase();
  return catalog.filter(
    (f) =>
      f.family.toLowerCase().includes(lower) ||
      f.category.toLowerCase().includes(lower),
  );
}

export function getFontMeta(family: string): FontMeta | undefined {
  return BUNDLED_FONTS.find((f) => f.family === family);
}
