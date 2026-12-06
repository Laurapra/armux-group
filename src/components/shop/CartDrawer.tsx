import { useEffect } from "react";
import { Link } from "react-router";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ShoppingCart, Trash2, X } from "lucide-react";
import { useCartDetails } from "../../hooks/useCartDetails";
import { useCatalog } from "../../hooks/useCatalog";
import { computeTotals, formatUsdAs } from "../../lib/pricing";
import { useCart } from "../../store/cart";
import { useActiveCurrency } from "./Price";
import { ProductVisual } from "./ProductVisual";
import { QuantityStepper } from "./QuantityStepper";

export function CartDrawer() {
  const { data: catalog } = useCatalog();
  const isOpen = useCart((state) => state.isOpen);
  const setOpen = useCart((state) => state.setOpen);
  const setQuantity = useCart((state) => state.setQuantity);
  const remove = useCart((state) => state.remove);
  const { items, count, hasProblems } = useCartDetails(catalog);
  const currency = useActiveCurrency(catalog?.monedas);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, setOpen]);

  const totals = catalog
    ? computeTotals(
        items.filter((item) => item.ok).map((item) => ({ unitUsd: item.unitUsd, cantidad: item.line.cantidad })),
        catalog,
      )
    : null;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Carrito de compras"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-bg shadow-2xl"
          >
            <header className="flex items-center justify-between border-b border-line px-6 py-5">
              <h2 className="flex items-center gap-2.5 text-xl font-bold">
                <ShoppingCart className="size-5 text-accent" />
                Tu carrito
                {count > 0 && <span className="text-sm font-semibold text-muted">({count})</span>}
              </h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Cerrar carrito"
                className="grid size-10 place-items-center rounded-full border border-line hover:border-accent hover:text-accent"
              >
                <X className="size-5" />
              </button>
            </header>

            {items.length === 0 || !catalog ? (
              <div className="grid flex-1 place-items-center px-6 text-center">
                <div>
                  <span className="mx-auto grid size-20 place-items-center rounded-full bg-surface-2 text-primary">
                    <ShoppingCart className="size-9" strokeWidth={1.5} />
                  </span>
                  <p className="mt-5 text-lg font-bold">Tu carrito está vacío</p>
                  <p className="mt-1 text-sm text-muted">Agrega productos desde la tienda para armar tu pedido.</p>
                  <Link
                    to="/tienda"
                    onClick={() => setOpen(false)}
                    className="mt-6 inline-flex rounded-full bg-flame-600 px-6 py-3 text-sm font-bold text-white hover:bg-flame-700"
                  >
                    Ir a la tienda
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {items.map(({ line, product, unitUsd, max, ok }) => (
                      <motion.li
                        key={`${line.sku}|${line.talla}`}
                        layout
                        exit={{ opacity: 0, x: 40 }}
                        className="flex gap-4 py-5"
                      >
                        {product ? (
                          <ProductVisual product={product} size="thumb" className="size-20 shrink-0 rounded-2xl" />
                        ) : (
                          <span className="size-20 shrink-0 rounded-2xl bg-surface-2" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold">{product?.nombre ?? `Ref. ${line.sku}`}</p>
                          <p className="text-xs text-muted">
                            {line.talla ? `Talla ${line.talla} · ` : ""}
                            {product ? formatUsdAs(unitUsd, currency, catalog.tasas) : ""}
                          </p>

                          {!ok && (
                            <p className="mt-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                              {max === 0
                                ? "Se agotó. Quítalo para continuar."
                                : `Solo quedan ${max}. Ajusta la cantidad.`}
                            </p>
                          )}

                          <div className="mt-3 flex items-center justify-between gap-3">
                            <QuantityStepper
                              size="sm"
                              label={`Cantidad de ${product?.nombre ?? line.sku}`}
                              value={line.cantidad}
                              max={max}
                              onChange={(value) => setQuantity(line.sku, line.talla, Math.min(value, Math.max(max, 1)))}
                            />
                            <span className="font-bold tabular-nums">
                              {formatUsdAs(unitUsd * line.cantidad, currency, catalog.tasas)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(line.sku, line.talla)}
                          aria-label={`Quitar ${product?.nombre ?? line.sku}`}
                          className="self-start text-muted hover:text-accent"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>

                <footer className="border-t border-line bg-surface px-6 py-5">
                  {totals && (
                    <div className="flex items-end justify-between">
                      <span className="text-sm font-semibold text-muted">Subtotal</span>
                      <span className="text-right">
                        <span className="block font-display text-2xl font-bold tabular-nums">
                          {formatUsdAs(totals.subtotalUsd, currency, catalog.tasas)}
                        </span>
                        <span className="text-xs text-muted tabular-nums">
                          {formatUsdAs(totals.subtotalUsd, currency === "VES" ? "USD" : "VES", catalog.tasas)}
                        </span>
                      </span>
                    </div>
                  )}
                  <Link
                    to="/checkout"
                    onClick={() => setOpen(false)}
                    aria-disabled={hasProblems}
                    className={`group mt-4 flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-[0.95rem] font-bold text-white transition ${
                      hasProblems
                        ? "pointer-events-none bg-muted/50"
                        : "bg-flame-600 shadow-xl shadow-flame-600/30 hover:bg-flame-700"
                    }`}
                  >
                    Continuar con el pedido
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                  <p className="mt-3 text-center text-xs text-muted">
                    El envío y los impuestos se calculan en el siguiente paso.
                  </p>
                </footer>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
