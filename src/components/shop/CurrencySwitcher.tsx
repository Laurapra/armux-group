import { ChevronDown } from "lucide-react";
import { useCatalog } from "../../hooks/useCatalog";
import { currencyMeta } from "../../lib/pricing";
import { currencyCodes } from "../../lib/schema";
import type { CurrencyCode } from "../../lib/schema";
import { useCurrency } from "../../store/currency";
import { useActiveCurrency } from "./Price";

export function CurrencySwitcher() {
  const { data } = useCatalog();
  const setCode = useCurrency((state) => state.setCode);
  const available = data?.monedas ?? ["USD", "VES"];
  const active = useActiveCurrency(available);

  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">Moneda en la que se muestran los precios</span>
      <select
        value={active}
        onChange={(event) => {
          const next = currencyCodes.find((code) => code === event.target.value);
          if (next) setCode(next);
        }}
        className="h-10 cursor-pointer appearance-none rounded-full border border-line bg-surface pl-4 pr-9 text-sm font-bold text-fg transition-colors hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {available.map((code: CurrencyCode) => (
          <option key={code} value={code}>
            {currencyMeta[code].short}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 size-4 text-muted" />
    </label>
  );
}
