import { useQuery } from "@tanstack/react-query";
import { fetchCatalog, refreshMs } from "../lib/api";
import { parseCatalog } from "../lib/schema";
import type { Catalog } from "../lib/schema";

const CACHE_KEY = "armux-catalogo";

/** Último catálogo visto, para pintar al instante mientras llega el dato fresco. */
function readCache(): Catalog | undefined {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? parseCatalog(JSON.parse(raw)) : undefined;
  } catch {
    return undefined;
  }
}

function writeCache(catalog: Catalog) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(catalog));
  } catch {
    // Sin almacenamiento disponible: la tienda funciona igual, solo sin arranque instantáneo.
  }
}

/**
 * Inventario en vivo: se vuelve a consultar cada `refreshMs`, al volver a la pestaña
 * y al recuperar la conexión. Todos los componentes comparten la misma consulta.
 */
export function useCatalog() {
  return useQuery({
    queryKey: ["catalogo"],
    queryFn: async ({ signal }) => {
      const catalog = await fetchCatalog(signal);
      writeCache(catalog);
      return catalog;
    },
    placeholderData: readCache,
    refetchInterval: refreshMs,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    staleTime: refreshMs / 2,
    retry: 2,
  });
}
