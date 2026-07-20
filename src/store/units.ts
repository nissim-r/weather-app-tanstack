import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { TemperatureUnit } from "~/lib/weather";

type UnitsState = {
  unit: TemperatureUnit;
  setUnit: (unit: TemperatureUnit) => void;
  toggle: () => void;
};

export const useUnits = create<UnitsState>()(
  persist(
    (set, get) => ({
      unit: "celsius",
      setUnit: (unit) => set({ unit }),
      toggle: () =>
        set({ unit: get().unit === "celsius" ? "fahrenheit" : "celsius" }),
    }),
    { name: "weather-units" },
  ),
);
