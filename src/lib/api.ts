import { demoCatalog } from "./demo-catalog";
import { orderResponseSchema, parseCatalog } from "./schema";
import type { Catalog, OrderConfirmation, OrderRequest } from "./schema";

const API_URL = (import.meta.env.VITE_SHEETS_API_URL ?? "").trim();

/** Sin URL configurada la tienda funciona con datos de ejemplo. */
export const isDemoMode = API_URL === "";

export const refreshMs = Math.max(10, Number(import.meta.env.VITE_REFRESH_SECONDS ?? 30) || 30) * 1000;

export class OrderError extends Error {
  agotados: string[];
  constructor(message: string, agotados: string[] = []) {
    super(message);
    this.name = "OrderError";
    this.agotados = agotados;
  }
}

export async function fetchCatalog(signal?: AbortSignal): Promise<Catalog> {
  if (isDemoMode) return demoCatalog();

  const response = await fetch(`${API_URL}?action=catalogo`, { signal, redirect: "follow" });
  if (!response.ok) throw new Error(`No se pudo leer el inventario (HTTP ${response.status}).`);
  return parseCatalog(await response.json());
}

/**
 * Envía el pedido. El Apps Script vuelve a calcular precios y a verificar stock
 * con lo que hay en la hoja en ese instante: nunca se confía en el total del navegador.
 * `estimate` solo se usa en modo demo.
 */
export async function submitOrder(
  order: OrderRequest,
  estimate: { totalUsd: number; tasaBs: number },
): Promise<OrderConfirmation> {
  if (isDemoMode) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    return {
      ok: true,
      numero: `DEMO-${Math.floor(1000 + Math.random() * 9000)}`,
      totalUsd: estimate.totalUsd,
      totalBs: estimate.totalUsd * estimate.tasaBs,
      tasaBs: estimate.tasaBs,
    };
  }

  // text/plain evita la petición previa (preflight) de CORS, que Apps Script no responde.
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "pedido", ...order }),
    redirect: "follow",
  });
  if (!response.ok) throw new OrderError(`No se pudo registrar el pedido (HTTP ${response.status}).`);

  const result = orderResponseSchema.parse(await response.json());
  if (!result.ok) throw new OrderError(result.error, result.agotados);
  return result;
}
