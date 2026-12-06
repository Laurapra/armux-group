import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CurrencyCode } from "../lib/schema";

type CurrencyState = {
  code: CurrencyCode;
  setCode: (code: CurrencyCode) => void;
};

/** Moneda en la que el visitante quiere ver los precios. En Venezuela lo habitual es ver USD y Bs. */
export const useCurrency = create<CurrencyState>()(
  persist(
    (set) => ({
      code: "USD",
      setCode: (code) => set({ code }),
    }),
    { name: "armux-moneda", storage: createJSONStorage(() => localStorage) },
  ),
);
