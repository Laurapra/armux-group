import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { PackageSearch, RefreshCw, Search } from "lucide-react";
import { ProductCard } from "../components/shop/ProductCard";
import { RateTicker } from "../components/shop/RateTicker";
import { useCatalog } from "../hooks/useCatalog";
import { unitPriceUsd } from "../lib/pricing";

type Sort = "destacados" | "precio-asc" | "precio-desc" | "nombre";

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export function ShopPage() {
  const { data: catalog, isPending, isError, refetch, isFetching } = useCatalog();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<Sort>("destacados");

  const categories = useMemo(
    () => [...new Set(catalog?.productos.map((product) => product.categoria))].sort((a, b) => a.localeCompare(b, "es")),
    [catalog],
  );
  const requested = params.get("categoria") ?? "";
  const category = categories.includes(requested) ? requested : "";

  const visible = useMemo(() => {
    if (!catalog) return [];
    const needle = normalize(query.trim());
    const list = catalog.productos.filter((product) => {
      if (!catalog.tienda.mostrarAgotados && !product.disponible) return false;
      if (onlyAvailable && !product.disponible) return false;
      if (category && product.categoria !== category) return false;
      if (!needle) return true;
      return normalize(`${product.nombre} ${product.sku} ${product.marca} ${product.categoria}`).includes(needle);
    });
    const byAvailability = (a: { disponible: boolean }, b: { disponible: boolean }) =>
      Number(b.disponible) - Number(a.disponible);

    return list.sort((a, b) => {
      if (sort === "precio-asc") return unitPriceUsd(a) - unitPriceUsd(b);
      if (sort === "precio-desc") return unitPriceUsd(b) - unitPriceUsd(a);
      if (sort === "nombre") return a.nombre.localeCompare(b.nombre, "es");
      // Destacados: primero lo disponible, luego lo marcado como destacado en la hoja.
      return byAvailability(a, b) || Number(b.destacado) - Number(a.destacado);
    });
  }, [catalog, query, onlyAvailable, category, sort]);

  const selectCategory = (value: string) => {
    setParams(value ? { categoria: value } : {}, { replace: true });
  };

  return (
    <>
      <section className="relative overflow-hidden border-b border-line pb-10 pt-32">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-grid mask-fade opacity-60" />
          <div className="absolute -right-32 top-0 size-[24rem] rounded-full bg-flame-500/15 blur-[110px]" />
          <div className="absolute -left-32 top-10 size-[26rem] rounded-full bg-navy-500/20 blur-[110px]" />
        </div>
        <div className="shell relative">
          <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-accent">
            <span className="h-px w-8 bg-accent" />
            Tienda
          </p>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.05] sm:text-5xl">
            Todo el catálogo, <span className="text-accent">con stock real</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            Precios en dólares con su equivalente en bolívares a la tasa del día. Lo que ves disponible es lo que
            hay en bodega ahora mismo.
          </p>
          <div className="mt-6">
            <RateTicker />
          </div>
        </div>
      </section>

      <section className="shell py-10 lg:py-14">
        {/* Barra de filtros */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Buscar productos</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nombre, referencia o marca"
              className="h-12 w-full rounded-full border border-line bg-surface pl-11 pr-5 text-[0.95rem] placeholder:text-muted/70 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
            />
          </label>

          <div className="flex items-center gap-3">
            <label className="inline-flex h-12 cursor-pointer select-none items-center gap-2.5 rounded-full border border-line bg-surface px-5 text-sm font-bold">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(event) => setOnlyAvailable(event.target.checked)}
                className="size-4 accent-flame-600"
              />
              Solo disponibles
            </label>
            <label>
              <span className="sr-only">Ordenar por</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                className="h-12 cursor-pointer rounded-full border border-line bg-surface px-5 text-sm font-bold focus:border-accent focus:outline-none"
              >
                <option value="destacados">Destacados</option>
                <option value="precio-asc">Menor precio</option>
                <option value="precio-desc">Mayor precio</option>
                <option value="nombre">Nombre (A–Z)</option>
              </select>
            </label>
          </div>
        </div>

        <div className="-mx-5 mt-5 overflow-x-auto px-5 pb-1 md:mx-0 md:px-0">
          <div role="tablist" aria-label="Categorías" className="flex w-max gap-2">
            {["", ...categories].map((value) => {
              const active = value === category;
              return (
                <button
                  key={value || "todas"}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => selectCategory(value)}
                  className={`relative shrink-0 rounded-full border px-4 py-2 text-sm font-bold transition-colors ${
                    active ? "border-transparent text-white" : "border-line bg-surface text-muted hover:text-fg"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="shop-category"
                      className="absolute inset-0 rounded-full bg-navy-700"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative">{value || "Todas"}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resultados */}
        {isPending && !catalog ? (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">
            {Array.from({ length: 8 }, (_, index) => (
              <li key={index} className="h-[26rem] animate-pulse rounded-3xl border border-line bg-surface" />
            ))}
          </ul>
        ) : isError && !catalog ? (
          <EmptyState
            title="No pudimos cargar el inventario"
            text="Revisa tu conexión e inténtalo de nuevo."
            action={
              <button
                type="button"
                onClick={() => refetch()}
                className="inline-flex items-center gap-2 rounded-full bg-flame-600 px-6 py-3 text-sm font-bold text-white hover:bg-flame-700"
              >
                <RefreshCw className={`size-4 ${isFetching ? "animate-spin" : ""}`} />
                Reintentar
              </button>
            }
          />
        ) : catalog && visible.length === 0 ? (
          <EmptyState
            title="No encontramos productos con esos filtros"
            text="Prueba con otra búsqueda o quita algún filtro."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setOnlyAvailable(false);
                  selectCategory("");
                }}
                className="rounded-full border border-line px-6 py-3 text-sm font-bold hover:border-accent hover:text-accent"
              >
                Ver todo el catálogo
              </button>
            }
          />
        ) : (
          catalog && (
            <>
              <p className="mt-8 text-sm font-semibold text-muted" aria-live="polite">
                {visible.length} {visible.length === 1 ? "producto" : "productos"}
              </p>
              <motion.ul layout className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <AnimatePresence mode="popLayout">
                  {visible.map((product) => (
                    <motion.li
                      key={product.sku}
                      layout
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.94 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <ProductCard product={product} catalog={catalog} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            </>
          )
        )}
      </section>
    </>
  );
}

function EmptyState({ title, text, action }: { title: string; text: string; action: React.ReactNode }) {
  return (
    <div className="mt-8 grid place-items-center rounded-3xl border border-dashed border-line bg-surface px-6 py-20 text-center">
      <div>
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-surface-2 text-primary">
          <PackageSearch className="size-9" strokeWidth={1.5} />
        </span>
        <h2 className="mt-5 text-xl font-bold">{title}</h2>
        <p className="mt-1 text-muted">{text}</p>
        <div className="mt-6">{action}</div>
      </div>
    </div>
  );
}
