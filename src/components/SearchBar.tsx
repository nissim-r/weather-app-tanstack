import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Search, X } from "lucide-react";
import { formatLocation, searchCities, type GeoResult } from "~/lib/weather";

type Props = {
  onSelect: (place: GeoResult) => void;
  placeholder?: string;
};

export function SearchBar({ onSelect, placeholder = "Search city…" }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GeoResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setError(null);
      return;
    }
    const t = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const list = await searchCities(query);
        setResults(list);
        setOpen(true);
        if (list.length === 0) setError("No cities found");
      } catch {
        setError("Search failed. Try again.");
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <div ref={boxRef} className="relative w-full max-w-xl">
      <div className="flex items-center gap-2 rounded-2xl border border-white/25 bg-white/15 px-4 py-3 shadow-lg backdrop-blur-xl transition focus-within:border-white/50 focus-within:bg-white/20">
        <Search className="h-5 w-5 shrink-0 opacity-80" aria-hidden />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder={placeholder}
          className="w-full bg-transparent text-base outline-none placeholder:opacity-60"
          aria-label="Search for a city"
          autoComplete="off"
        />
        {loading && <Loader2 className="h-4 w-4 animate-spin opacity-80" />}
        {query && !loading && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setOpen(false);
            }}
            className="rounded-full p-1 opacity-70 transition hover:bg-white/20 hover:opacity-100"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && (results.length > 0 || error) && (
        <ul
          className="absolute z-30 mt-2 max-h-72 w-full overflow-auto rounded-2xl border border-white/20 bg-slate-900/90 py-2 text-white shadow-2xl backdrop-blur-xl"
          role="listbox"
        >
          {error && results.length === 0 && (
            <li className="px-4 py-3 text-sm text-white/70">{error}</li>
          )}
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                role="option"
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-white/10"
                onClick={() => {
                  onSelect(r);
                  setQuery(formatLocation(r));
                  setOpen(false);
                }}
              >
                <MapPin className="h-4 w-4 shrink-0 text-sky-300" />
                <span className="text-sm font-medium">{formatLocation(r)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
