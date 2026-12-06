import { useCatalog } from "../../hooks/useCatalog";
import { isDemoMode } from "../../lib/api";
import { formatMoney } from "../../lib/pricing";

const timeFormat = new Intl.DateTimeFormat("es-VE", { hour: "numeric", minute: "2-digit" });

/** Tasa del día e indicador de que el inventario está sincronizado con la hoja. */
export function RateTicker() {
  const { data, dataUpdatedAt, isFetching, isError } = useCatalog();
  if (!data) return null;

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
      <span className="inline-flex items-center gap-2 font-semibold">
        <span className="relative flex size-2.5">
          {!isError && (
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          )}
          <span className={`relative inline-flex size-2.5 rounded-full ${isError ? "bg-amber-500" : "bg-emerald-500"}`} />
        </span>
        {isError
          ? "Sin conexión con el inventario"
          : isFetching
            ? "Actualizando inventario…"
            : `Inventario en vivo · ${dataUpdatedAt ? timeFormat.format(dataUpdatedAt) : ""}`}
      </span>
      <span className="text-muted">
        1 USD = <strong className="font-bold text-fg tabular-nums">{formatMoney(data.tasas.VES, "VES")}</strong>
        {data.tasas.fuente && ` · ${data.tasas.fuente}`}
      </span>
      {isDemoMode && (
        <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-800 dark:text-amber-300">
          Datos de ejemplo
        </span>
      )}
    </div>
  );
}
