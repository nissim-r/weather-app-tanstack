/** Open-Meteo weather + geocoding client (no API key). */

export type TemperatureUnit = "celsius" | "fahrenheit";

export interface GeoResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface CurrentWeather {
  time: string;
  temperature_2m: number;
  apparent_temperature: number;
  relative_humidity_2m: number;
  weather_code: number;
  wind_speed_10m: number;
  wind_direction_10m: number;
  precipitation: number;
  uv_index: number;
  is_day: number;
}

export interface HourlyWeather {
  time: string[];
  temperature_2m: number[];
  weather_code: number[];
  precipitation_probability: number[];
  is_day: number[];
}

export interface DailyWeather {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_sum: number[];
  precipitation_probability_max: number[];
  uv_index_max: number[];
  sunrise: string[];
  sunset: string[];
}

export interface WeatherBundle {
  latitude: number;
  longitude: number;
  timezone: string;
  current: CurrentWeather;
  hourly: HourlyWeather;
  daily: DailyWeather;
  units: {
    temperature: string;
    wind: string;
    precipitation: string;
  };
}

export async function searchCities(query: string, count = 6): Promise<GeoResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", q);
  url.searchParams.set("count", String(count));
  url.searchParams.set("language", "en");
  url.searchParams.set("format", "json");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const data = (await res.json()) as { results?: GeoResult[] };
  return data.results ?? [];
}

export async function fetchWeather(
  lat: number,
  lon: number,
  unit: TemperatureUnit = "celsius",
): Promise<WeatherBundle> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set(
    "current",
    [
      "temperature_2m",
      "apparent_temperature",
      "relative_humidity_2m",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
      "precipitation",
      "uv_index",
      "is_day",
    ].join(","),
  );
  url.searchParams.set(
    "hourly",
    [
      "temperature_2m",
      "weather_code",
      "precipitation_probability",
      "is_day",
    ].join(","),
  );
  url.searchParams.set(
    "daily",
    [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
      "precipitation_probability_max",
      "uv_index_max",
      "sunrise",
      "sunset",
    ].join(","),
  );
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("forecast_days", "7");
  url.searchParams.set("temperature_unit", unit);
  url.searchParams.set("wind_speed_unit", unit === "fahrenheit" ? "mph" : "kmh");
  url.searchParams.set("precipitation_unit", unit === "fahrenheit" ? "inch" : "mm");

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`Weather fetch failed (${res.status})`);
  const data = await res.json();

  return {
    latitude: data.latitude,
    longitude: data.longitude,
    timezone: data.timezone,
    current: data.current,
    hourly: data.hourly,
    daily: data.daily,
    units: {
      temperature: data.current_units?.temperature_2m ?? (unit === "celsius" ? "°C" : "°F"),
      wind: data.current_units?.wind_speed_10m ?? (unit === "celsius" ? "km/h" : "mph"),
      precipitation:
        data.current_units?.precipitation ?? (unit === "celsius" ? "mm" : "in"),
    },
  };
}

export function formatLocation(place: GeoResult): string {
  const parts = [place.name];
  if (place.admin1 && place.admin1 !== place.name) parts.push(place.admin1);
  if (place.country) parts.push(place.country);
  return parts.join(", ");
}

export function weatherLabel(code: number): string {
  if (code === 0) return "Clear sky";
  if (code === 1) return "Mainly clear";
  if (code === 2) return "Partly cloudy";
  if (code === 3) return "Overcast";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 57) return "Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Rain showers";
  if (code >= 85 && code <= 86) return "Snow showers";
  if (code >= 95) return "Thunderstorm";
  return "Unknown";
}

export type SkyTheme = {
  from: string;
  via: string;
  to: string;
  glow: string;
  card: string;
  text: string;
  muted: string;
};

export function skyTheme(code: number, isDay: boolean): SkyTheme {
  if (!isDay) {
    return {
      from: "#0b1226",
      via: "#1a2744",
      to: "#0f172a",
      glow: "rgba(99,102,241,0.25)",
      card: "rgba(15,23,42,0.45)",
      text: "#f8fafc",
      muted: "rgba(226,232,240,0.72)",
    };
  }
  if (code === 0 || code === 1) {
    return {
      from: "#38bdf8",
      via: "#60a5fa",
      to: "#818cf8",
      glow: "rgba(253,224,71,0.35)",
      card: "rgba(255,255,255,0.18)",
      text: "#ffffff",
      muted: "rgba(255,255,255,0.78)",
    };
  }
  if (code === 2) {
    return {
      from: "#7dd3fc",
      via: "#93c5fd",
      to: "#a5b4fc",
      glow: "rgba(255,255,255,0.25)",
      card: "rgba(255,255,255,0.2)",
      text: "#0f172a",
      muted: "rgba(15,23,42,0.65)",
    };
  }
  if (code === 3 || code === 45 || code === 48) {
    return {
      from: "#64748b",
      via: "#94a3b8",
      to: "#cbd5e1",
      glow: "rgba(148,163,184,0.4)",
      card: "rgba(255,255,255,0.22)",
      text: "#0f172a",
      muted: "rgba(15,23,42,0.65)",
    };
  }
  if (code >= 51 && code <= 67 || code >= 80 && code <= 82) {
    return {
      from: "#334155",
      via: "#475569",
      to: "#1e3a5f",
      glow: "rgba(56,189,248,0.25)",
      card: "rgba(15,23,42,0.4)",
      text: "#f8fafc",
      muted: "rgba(226,232,240,0.75)",
    };
  }
  if (code >= 71 && code <= 86) {
    return {
      from: "#e2e8f0",
      via: "#bae6fd",
      to: "#e0f2fe",
      glow: "rgba(255,255,255,0.5)",
      card: "rgba(255,255,255,0.4)",
      text: "#0f172a",
      muted: "rgba(15,23,42,0.6)",
    };
  }
  // thunderstorm / default stormy
  return {
    from: "#1e1b4b",
    via: "#312e81",
    to: "#0f172a",
    glow: "rgba(168,85,247,0.35)",
    card: "rgba(15,23,42,0.5)",
    text: "#f8fafc",
    muted: "rgba(226,232,240,0.75)",
  };
}

export function uvLabel(uv: number): string {
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate";
  if (uv < 8) return "High";
  if (uv < 11) return "Very high";
  return "Extreme";
}

export function windDirection(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}
