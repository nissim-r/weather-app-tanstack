import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CloudSun,
  Loader2,
  MapPin,
  RefreshCw,
} from "lucide-react";
import { SearchBar } from "~/components/SearchBar";
import { CurrentWeatherCard } from "~/components/CurrentWeather";
import { HourlyForecast } from "~/components/HourlyForecast";
import { DailyForecast } from "~/components/DailyForecast";
import {
  fetchWeather,
  skyTheme,
  type GeoResult,
  type WeatherBundle,
} from "~/lib/weather";
import { useUnits } from "~/store/units";

export const Route = createFileRoute("/")({
  component: WeatherApp,
});

const DEFAULT_PLACE: GeoResult = {
  id: 5128581,
  name: "New York",
  latitude: 40.7128,
  longitude: -74.006,
  country: "United States",
  admin1: "New York",
  timezone: "America/New_York",
};

type Status = "idle" | "loading" | "ready" | "error";

function WeatherApp() {
  const { unit, toggle } = useUnits();
  const [place, setPlace] = useState<GeoResult | null>(null);
  const [weather, setWeather] = useState<WeatherBundle | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (p: GeoResult) => {
      setStatus("loading");
      setError(null);
      setPlace(p);
      try {
        const data = await fetchWeather(p.latitude, p.longitude, unit);
        setWeather(data);
        setStatus("ready");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to load weather");
        setStatus("error");
      }
    },
    [unit],
  );

  // Initial load: geolocation → fallback NYC
  useEffect(() => {
    let cancelled = false;
    const boot = async () => {
      setStatus("loading");
      try {
        if (typeof navigator !== "undefined" && navigator.geolocation) {
          await new Promise<void>((resolve) => {
            navigator.geolocation.getCurrentPosition(
              async (pos) => {
                if (cancelled) return;
                const p: GeoResult = {
                  id: 0,
                  name: "Your location",
                  latitude: pos.coords.latitude,
                  longitude: pos.coords.longitude,
                };
                await load(p);
                resolve();
              },
              async () => {
                if (cancelled) return;
                await load(DEFAULT_PLACE);
                resolve();
              },
              { timeout: 5000, maximumAge: 600_000 },
            );
          });
        } else {
          await load(DEFAULT_PLACE);
        }
      } catch {
        if (!cancelled) await load(DEFAULT_PLACE);
      }
    };
    void boot();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reload when unit changes and we already have a place
  useEffect(() => {
    if (place) void load(place);
    // only when unit flips
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit]);

  const theme = useMemo(() => {
    if (!weather) {
      return skyTheme(1, true);
    }
    return skyTheme(weather.current.weather_code, weather.current.is_day === 1);
  }, [weather]);

  return (
    <div
      className="relative min-h-screen overflow-hidden transition-colors duration-700"
      style={{
        color: theme.text,
        background: `linear-gradient(160deg, ${theme.from} 0%, ${theme.via} 45%, ${theme.to} 100%)`,
      }}
    >
      {/* Atmospheric glow */}
      <div
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: theme.glow }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full blur-3xl opacity-60"
        style={{ background: theme.glow }}
        aria-hidden
      />

      <div className="relative mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-white/20 p-2 backdrop-blur-md">
              <CloudSun className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <div>
              <div className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
                Atmos
              </div>
              <div className="text-xs opacity-60">Open-Meteo weather</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => toggle()}
              className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-sm font-semibold backdrop-blur-md transition hover:bg-white/25"
              aria-label="Toggle temperature unit"
            >
              {unit === "celsius" ? "°C" : "°F"}
              <span className="mx-1 opacity-40">/</span>
              <span className="opacity-50">
                {unit === "celsius" ? "°F" : "°C"}
              </span>
            </button>
            {place && (
              <button
                type="button"
                onClick={() => void load(place)}
                disabled={status === "loading"}
                className="rounded-full border border-white/25 bg-white/15 p-2 backdrop-blur-md transition hover:bg-white/25 disabled:opacity-50"
                aria-label="Refresh weather"
              >
                <RefreshCw
                  className={`h-4 w-4 ${status === "loading" ? "animate-spin" : ""}`}
                />
              </button>
            )}
          </div>
        </header>

        <SearchBar onSelect={(p) => void load(p)} />

        {/* States */}
        {status === "loading" && !weather && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 py-24">
            <Loader2 className="h-10 w-10 animate-spin opacity-80" />
            <p className="text-sm opacity-70">Fetching the sky…</p>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-white/20 bg-white/10 px-6 py-12 text-center backdrop-blur-md">
            <AlertCircle className="h-10 w-10 opacity-80" />
            <div>
              <p className="font-semibold">Couldn’t load weather</p>
              <p className="mt-1 text-sm opacity-70">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => place && void load(place)}
              className="rounded-full bg-white/20 px-5 py-2 text-sm font-semibold backdrop-blur-md transition hover:bg-white/30"
            >
              Try again
            </button>
          </div>
        )}

        {status === "idle" && !weather && (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
            <MapPin className="h-10 w-10 opacity-60" />
            <p className="font-[family-name:var(--font-display)] text-xl font-medium">
              Search a city to begin
            </p>
            <p className="max-w-sm text-sm opacity-65">
              Try London, Tokyo, or your hometown. Forecasts include hourly and
              7-day outlooks.
            </p>
          </div>
        )}

        {weather && place && status !== "error" && (
          <div className="flex flex-col gap-8 pb-10">
            {status === "loading" && (
              <div className="flex items-center gap-2 text-sm opacity-70">
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating…
              </div>
            )}
            <CurrentWeatherCard place={place} weather={weather} />
            <HourlyForecast weather={weather} />
            <DailyForecast weather={weather} />
            <footer className="pt-4 text-center text-xs opacity-50">
              Data by{" "}
              <a
                href="https://open-meteo.com"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2 hover:opacity-80"
              >
                Open-Meteo
              </a>
              · No API key required
            </footer>
          </div>
        )}
      </div>
    </div>
  );
}
