import type { Catalog, CurrencyCode, DeliveryMethod, PaymentMethod, Product, Rates } from "./schema";

/**
 * Regla de precios: todo se guarda en USD (moneda base) y se convierte al mostrar.
 *   Bs.  = USD × tasa BCV del día
 *   EUR  = USD × (tasa BCV dólar ÷ tasa BCV euro)
 *   USDT = USD × factor configurable (1 por defecto)
 * La misma lógica vive en el Apps Script, que es quien fija el total real del pedido.
 */

export const currencyMeta: Record<CurrencyCode, { label: string; short: string }> = {
  USD: { label: "Dólares (USD)", short: "USD" },
  VES: { label: "Bolívares (Bs.)", short: "Bs." },
  EUR: { label: "Euros (EUR)", short: "EUR" },
  USDT: { label: "Tether (USDT)", short: "USDT" },
};

const number2 = new Intl.NumberFormat("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function convert(usd: number, code: CurrencyCode, rates: Rates): number {
  if (code === "USD") return usd;
  if (code === "VES") return usd * rates.VES;
  if (code === "EUR") return usd * (rates.EUR ?? 1);
  return usd * rates.USDT;
}

export function formatMoney(amount: number, code: CurrencyCode): string {
  const value = number2.format(round2(amount));
  if (code === "USD") return `$${value}`;
  if (code === "VES") return `Bs. ${value}`;
  if (code === "EUR") return `€${value}`;
  return `${value} USDT`;
}

export function formatUsdAs(usd: number, code: CurrencyCode, rates: Rates): string {
  return formatMoney(convert(usd, code, rates), code);
}

export function unitPriceUsd(product: Product): number {
  return product.precioOfertaUsd !== null && product.precioOfertaUsd < product.precioUsd
    ? product.precioOfertaUsd
    : product.precioUsd;
}

export function discountPercent(product: Product): number {
  const price = unitPriceUsd(product);
  if (price >= product.precioUsd || product.precioUsd === 0) return 0;
  return Math.round((1 - price / product.precioUsd) * 100);
}

/** Unidades que se pueden pedir de un producto (Infinity si no se lleva conteo). */
export function maxQuantity(product: Product): number {
  if (!product.disponible) return 0;
  return product.cantidad === null ? Number.POSITIVE_INFINITY : product.cantidad;
}

export type Totals = {
  subtotalUsd: number;
  /** IVA sumado al total (0 si los precios ya lo incluyen) */
  ivaUsd: number;
  /** IVA contenido en los precios, solo informativo */
  ivaIncluidoUsd: number;
  envioUsd: number;
  igtfUsd: number;
  totalUsd: number;
};

export function computeTotals(
  lines: { unitUsd: number; cantidad: number }[],
  catalog: Pick<Catalog, "impuestos">,
  pago?: PaymentMethod,
  entrega?: DeliveryMethod,
): Totals {
  const { ivaPorcentaje, preciosIncluyenIva, cobrarIgtf, igtfPorcentaje } = catalog.impuestos;
  const subtotalUsd = round2(lines.reduce((sum, line) => sum + line.unitUsd * line.cantidad, 0));
  const ivaRate = ivaPorcentaje / 100;

  const ivaUsd = preciosIncluyenIva ? 0 : round2(subtotalUsd * ivaRate);
  const ivaIncluidoUsd = preciosIncluyenIva ? round2(subtotalUsd - subtotalUsd / (1 + ivaRate)) : 0;
  const envioUsd = round2(entrega?.costoUsd ?? 0);
  const base = subtotalUsd + ivaUsd + envioUsd;
  const igtfUsd = cobrarIgtf && pago?.aplicaIgtf ? round2(base * (igtfPorcentaje / 100)) : 0;

  return { subtotalUsd, ivaUsd, ivaIncluidoUsd, envioUsd, igtfUsd, totalUsd: round2(base + igtfUsd) };
}
