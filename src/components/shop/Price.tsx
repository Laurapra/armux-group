import { convert, formatMoney } from "../../lib/pricing";
import type { CurrencyCode, Rates } from "../../lib/schema";
import { useCurrency } from "../../store/currency";

/** Moneda elegida por el visitante, o USD si la tienda no la tiene activa. */
export function useActiveCurrency(available: CurrencyCode[] | undefined): CurrencyCode {
  const code = useCurrency((state) => state.code);
  return available?.includes(code) ? code : "USD";
}

type PriceProps = {
  usd: number;
  /** Precio antes de la oferta, si aplica */
  beforeUsd?: number;
  rates: Rates;
  currencies: CurrencyCode[];
  size?: "md" | "lg";
};

/**
 * Precio principal en la moneda elegida y, debajo, la referencia:
 * en Bs. si se ve en divisas, o en USD si se ve en bolívares.
 */
export function Price({ usd, beforeUsd, rates, currencies, size = "md" }: PriceProps) {
  const active = useActiveCurrency(currencies);
  const reference: CurrencyCode = active === "VES" ? "USD" : "VES";
  const showReference = currencies.includes(reference);

  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-2.5">
        <span className={`font-display font-bold tabular-nums ${size === "lg" ? "text-4xl" : "text-2xl"}`}>
          {formatMoney(convert(usd, active, rates), active)}
        </span>
        {beforeUsd !== undefined && beforeUsd > usd && (
          <span className="text-sm font-semibold text-muted line-through tabular-nums">
            {formatMoney(convert(beforeUsd, active, rates), active)}
          </span>
        )}
      </p>
      {showReference && (
        <p className="mt-0.5 text-xs font-medium text-muted tabular-nums">
          {formatMoney(convert(usd, reference, rates), reference)}
          {reference === "VES" ? " a tasa BCV" : " de referencia"}
        </p>
      )}
    </div>
  );
}
