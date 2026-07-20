import { getWeatherIcon } from "~/lib/weather-icons";
import { weatherLabel, type WeatherBundle } from "~/lib/weather";

type Props = { weather: WeatherBundle };

export function DailyForecast({ weather }: Props) {
  const days = weather.daily.time.map((t, i) => ({
    time: t,
    code: weather.daily.weather_code[i],
    max: weather.daily.temperature_2m_max[i],
    min: weather.daily.temperature_2m_min[i],
    pop: weather.daily.precipitation_probability_max[i],
    precip: weather.daily.precipitation_sum[i],
    uv: weather.daily.uv_index_max[i],
  }));

  return (
    <section className="w-full">
      <h2 className="mb-3 font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight">
        7-day forecast
      </h2>
      <div className="flex flex-col gap-2">
        {days.map((d, idx) => {
          const Icon = getWeatherIcon(d.code, true);
          const dayLabel =
            idx === 0
              ? "Today"
              : new Date(d.time + "T12:00:00").toLocaleDateString(undefined, {
                  weekday: "short",
                });
          const dateLabel = new Date(d.time + "T12:00:00").toLocaleDateString(
            undefined,
            { month: "short", day: "numeric" },
          );
          return (
            <div
              key={d.time}
              className="grid grid-cols-[4.5rem_2rem_1fr_auto] items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md sm:grid-cols-[5rem_2.5rem_1fr_auto_auto]"
            >
              <div>
                <div className="text-sm font-semibold">{dayLabel}</div>
                <div className="text-xs opacity-60">{dateLabel}</div>
              </div>
              <Icon className="h-6 w-6" strokeWidth={1.5} />
              <div className="hidden text-sm opacity-80 sm:block">
                {weatherLabel(d.code)}
              </div>
              <div className="text-right text-xs opacity-70 sm:text-left">
                {d.pop > 0 ? `${d.pop}% rain` : ""}
              </div>
              <div className="flex items-baseline justify-end gap-2 tabular-temp">
                <span className="text-base font-semibold">{Math.round(d.max)}°</span>
                <span className="text-sm opacity-55">{Math.round(d.min)}°</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
