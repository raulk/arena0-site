import { useState, useRef, useEffect, useCallback } from "react";
import { fetchFontCatalog, searchFonts, loadFont, loadFontPreview } from "../../lib/fonts";
import type { FontMeta } from "../../types";

interface FontSearchProps {
  value: string;
  onChange: (family: string, meta: FontMeta | undefined) => void;
  label: string;
}

export function FontSearch({ value, onChange, label }: FontSearchProps) {
  const [query, setQuery] = useState(value);
  const [open, setOpen] = useState(false);
  const [results, setResults] = useState<FontMeta[]>([]);
  const [catalog, setCatalog] = useState<FontMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load catalog once on mount
  useEffect(() => {
    setLoading(true);
    void fetchFontCatalog().then((cat) => {
      setCatalog(cat);
      setLoading(false);
    });
  }, []);

  // Sync display value when prop changes externally
  useEffect(() => {
    setQuery(value);
  }, [value]);

  // Debounced search
  const runSearch = useCallback(
    (q: string, cat: FontMeta[]) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setResults(searchFonts(q, cat).slice(0, 24));
      }, 120);
    },
    [],
  );

  useEffect(() => {
    runSearch(query, catalog);
  }, [query, catalog, runSearch]);

  const handleSelect = (font: FontMeta) => {
    setQuery(font.family);
    setOpen(false);
    void loadFont(font.family, font.axes).then(() => {
      onChange(font.family, font);
    });
  };

  return (
    <div className="relative">
      <label className="text-xs text-ink-muted block mb-1">{label}</label>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          className="w-full px-3 py-1.5 text-sm bg-surface border border-ink/10 rounded-md focus:outline-none focus:border-ink/30 pr-7"
          placeholder="Search fonts..."
        />
        {loading && (
          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-ink-muted/50 pointer-events-none">
            …
          </span>
        )}
      </div>
      {open && results.length > 0 && (
        <div className="absolute z-10 mt-1 w-full max-h-56 overflow-y-auto bg-surface border border-ink/10 rounded-md shadow-lg">
          {results.map((font) => (
            <button
              key={font.family}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => loadFontPreview(font.family)}
              onClick={() => handleSelect(font)}
              className="w-full text-left px-3 py-2 text-sm hover:bg-surface-alt transition-colors flex justify-between items-center gap-3"
            >
              <span style={{ fontFamily: `"${font.family}", sans-serif` }}>
                {font.family}
              </span>
              <span className="text-[10px] text-ink-muted shrink-0">{font.category}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
