# Atmos — Weather App

Polished weather app built with **TanStack Start**, React 19, Tailwind v4, and the free **Open-Meteo** API (no API key).

## Features

- City search (geocoding)
- Current conditions with large tabular temperature
- Feels like, humidity, wind, UV, precipitation
- 24-hour forecast strip
- 7-day forecast
- °C / °F toggle (persisted)
- Atmospheric sky-tinted UI with Lucide icons
- Loading / error / empty states
- Mobile responsive

## Scripts

```bash
npm install
npm run dev      # 0.0.0.0:8080
npm run build
npm run typecheck
bash startup.sh  # starts dev if not already up
```

## Stack

- TanStack Start + Router
- Vite 6, React 19
- Tailwind CSS v4
- Zustand (units)
- Lucide React
- Open-Meteo Forecast + Geocoding APIs
