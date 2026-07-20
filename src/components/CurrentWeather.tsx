import {
  CloudRain,
  Droplets,
  Eye,
  Gauge,
  Thermometer,
  Wind,
} from "lucide-react";
import { getWeatherIcon } from "~/lib/weather-icons";
import {
  type WeatherBundle,
  type GeoResult,
  formatLocation,
  uvLabel,
  weatherLabel,
  windDirection,
} from "~/lib/weather";

type Props = {
  place: GeoResult;
  weather: WeatherBundle;
};

function Stat({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider opacity-70">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="text-xl font-semibold tabular-temp">{value}</div>
      {sub && <div className="text-xs opacity-60">{sub}</div>}
    </div>
  );
}

export function CurrentWeatherCard({ place, weather }: Props) {
  const c = weather.current;
  const Icon = getWeatherIcon(c.weather_code, c.is_day === 1);
  const tempUnit = weather.units.temperature;

  return (
    <section className="w-full">
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight sm:text-4xl">
            {place.name}
          </h1>
          <p className="mt-1 text-sm opacity-70">{formatLocation(place)}</p>
        </div>
        <p className="text-sm opacity-60">
          {new Date(c.time).toLocaleString(undefined, {
            weekday: "long",
            hour: "numeric",
            minute: "2-digit",
          })}
        </p>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-10">
        <div className="flex items-center gap-4">
          <div className="rounded-3xl bg-white/15 p-5 shadow-inner backdrop-blur-md">
            <Icon className="h-16 w-16 sm:h-20 sm:w-20" strokeWidth={1.25} />
          </div>
          <div>
            <div className="font-[family-name:var(--font-display)] text-7xl font-light leading-none tracking-tighter tabular-temp sm:text-8xl">
              {Math.round(c.temperature_2m)}
              <span className="align-top text-3xl opacity-70 sm:text-4xl">
                {tempUnit}
              </span>
            </div>
            <p className="mt-2 text-lg font-medium opacity-90">
              {weatherLabel(c.weather_code)}
            </p>
          </div>
        </div>

        <div className="grid w-full flex-1 grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat
            icon={Thermometer}
            label="Feels like"
            value={`${Math.round(c.apparent_temperature)}${tempUnit}`}
          />
          <Stat
            icon={Droplets}
            label="Humidity"
            value={`${c.relative_humidity_2m}%`}
          />
          <Stat
            icon={Wind}
            label="Wind"
            value={`${Math.round(c.wind_speed_10m)} ${weather.units.wind}`}
            sub={windDirection(c.wind_direction_10m)}
          />
          <Stat
            icon={Eye}
            label="UV index"
            value={String(Math.round(c.uv_index))}
            sub={uvLabel(c.uv_index)}
          />
          <Stat
            icon={CloudRain}
            label="Precip"
            value={`${c.precipitation} ${weather.units.precipitation}`}
          />
          <Stat
            icon={Gauge}
            label="Daylight"
            value={c.is_day ? "Day" : "Night"}
          />
        </div>
      </div>
    </section>
  );
}
