import { getWeatherIcon } from "~/lib/weather-icons";
import type { WeatherBundle } from "~/lib/weather";

type Props = { weather: WeatherBundle };

export function HourlyForecast({ weather }: Props) {
  const now = Date.now();
  const items = weather.hourly.time
    .map((t, i) => ({
      time: t,
      temp: weather.hourly.temperature_2m[i],
      code: weather.hourly.weather_code[i],
      pop: weather.hourly.precipitation_probability[i],
      isDay: weather.hourly.is_day[i] === 1,
      ts: new Date(t).getTime(),
    }))
    .filter((h) => h.ts >= now - 60 * 60 * 1000)
    .slice(0, 24);

  return (
    <section className="w-full">
      <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
        Next 24 hours
      </h2>
      <div className="forecast-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-2">
        {items.map((h) => {
          const Icon = getWeatherIcon(h.code, h.isDay);
          const label = new Date(h.time).toLocaleTimeString(undefined, {
            hour: "numeric",
          });
          return (
            <div
              key={h.time}
              className="flex min-w-[4.5rem] flex-col items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur-md"
            >
              <span className="text-xs font-medium opacity-70">{label}</span>
              <Icon className="h-6 w-6" strokeWidth={1.5} />
              <span className="text-base font-semibold tabular-temp">
                {Math.round(h.temp)}°
              </span>
              {h.pop > 0 && (
                <span className="text-[10px] font-medium text-sky-200/90">
                  {h.pop}%
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
