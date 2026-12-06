import { useState } from "react";
import { Link, useParams } from "react-router";
import { motion } from "motion/react";
import { ArrowLeft, Check, ShoppingCart } from "lucide-react";
import { Price } from "../components/shop/Price";
import { ProductVisual } from "../components/shop/ProductVisual";
import { QuantityStepper } from "../components/shop/QuantityStepper";
import { RateTicker } from "../components/shop/RateTicker";
import { StockBadge } from "../components/shop/StockBadge";
import { useCatalog } from "../hooks/useCatalog";
import { currencyMeta, discountPercent, formatUsdAs, maxQuantity, unitPriceUsd } from "../lib/pricing";
import { useCart } from "../store/cart";

export function ProductPage() {
  const { sku = "" } = useParams();
  const { data: catalog, isPending } = useCatalog();
  const add = useCart((state) => state.add);
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [missingSize, setMissingSize] = useState(false);

  const product = catalog?.productos.find((item) => item.sku === sku);

  if (isPending && !catalog) {
    return (
      <div className="shell pb-24 pt-32">
        <div className="h-[32rem] animate-pulse rounded-[2rem] border border-line bg-surface" />
      </div>
    );
  }

  if (!catalog || !product) {
    return (
      <div className="shell grid min-h-[70vh] place-items-center pb-24 pt-32 text-center">
        <div>
          <h1 className="text-3xl font-bold">Este producto ya no está en el catálogo</h1>
          <p className="mt-2 text-muted">Puede que se haya retirado o que el enlace esté incompleto.</p>
          <Link
            to="/tienda"
            className="mt-6 inline-flex rounded-full bg-flame-600 px-6 py-3 text-sm font-bold text-white hover:bg-flame-700"
          >
            Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const max = maxQuantity(product);
  const unitUsd = unitPriceUsd(product);
  const discount = discountPercent(product);
  const needsSize = product.tallas.length > 0;

  const handleAdd = () => {
    if (needsSize && !size) {
      setMissingSize(true);
      return;
    }
    add(product.sku, size, Math.min(quantity, max), max);
  };

  return (
    <div className="shell pb-20 pt-28 lg:pb-28 lg:pt-32">
      <Link to="/tienda" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-accent">
        <ArrowLeft className="size-4" />
        Volver a la tienda
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="group relative lg:sticky lg:top-28 lg:self-start"
        >
          <ProductVisual
            product={product}
            size="detail"
            className={`aspect-square rounded-[2rem] border border-line ${product.disponible ? "" : "grayscale"}`}
          />
          {discount > 0 && product.disponible && (
            <span className="absolute left-5 top-5 rounded-full bg-flame-600 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
              Oferta −{discount}%
            </span>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/tienda?categoria=${encodeURIComponent(product.categoria)}`}
              className="text-xs font-bold uppercase tracking-[0.18em] text-accent hover:underline"
            >
              {product.categoria}
            </Link>
            <StockBadge product={product} lowStock={catalog.tienda.stockBajo} />
          </div>

          <h1 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">{product.nombre}</h1>
          <p className="mt-2 text-sm font-medium text-muted">
            {[product.marca, `Ref. ${product.sku}`].filter(Boolean).join(" · ")}
          </p>

          <div className="mt-6">
            <Price
              size="lg"
              usd={unitUsd}
              beforeUsd={product.precioUsd}
              rates={catalog.tasas}
              currencies={catalog.monedas}
            />
          </div>

          {product.descripcion && <p className="mt-6 leading-relaxed text-muted">{product.descripcion}</p>}

          {needsSize && (
            <fieldset className="mt-8">
              <legend className="text-sm font-bold">Talla</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.tallas.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={size === option}
                    disabled={!product.disponible}
                    onClick={() => {
                      setSize(option);
                      setMissingSize(false);
                    }}
                    className={`min-w-12 rounded-xl border px-4 py-2.5 text-sm font-bold transition disabled:opacity-40 ${
                      size === option
                        ? "border-navy-700 bg-navy-700 text-white"
                        : "border-line bg-surface hover:border-accent"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {missingSize && (
                <p role="alert" className="mt-2 text-sm font-bold text-accent">
                  Elige una talla para agregarlo al carrito.
                </p>
              )}
            </fieldset>
          )}

          {product.disponible ? (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <QuantityStepper
                label="Cantidad"
                value={Math.min(quantity, max)}
                max={max}
                onChange={(value) => setQuantity(Math.max(1, Math.min(value, max)))}
              />
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex flex-1 items-center justify-center gap-2.5 rounded-full bg-flame-600 px-8 py-3.5 text-[0.95rem] font-bold text-white shadow-xl shadow-flame-600/30 transition hover:-translate-y-0.5 hover:bg-flame-700 sm:flex-none"
              >
                <ShoppingCart className="size-[18px]" />
                Agregar al carrito
              </button>
            </div>
          ) : (
            <p className="mt-8 rounded-2xl border border-dashed border-line bg-surface p-5 font-semibold text-muted">
              Este producto está agotado por ahora. Vuelve a consultar pronto: el inventario se actualiza en vivo.
            </p>
          )}

          {/* Precio en todas las monedas activas */}
          <div className="mt-10 rounded-3xl border border-line bg-surface p-6">
            <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-muted">Precio por moneda</h2>
            <dl className="mt-4 divide-y divide-line">
              {catalog.monedas.map((code) => (
                <div key={code} className="flex items-center justify-between py-2.5">
                  <dt className="flex items-center gap-2 text-sm font-semibold">
                    <Check className="size-4 text-accent" strokeWidth={3} />
                    {currencyMeta[code].label}
                  </dt>
                  <dd className="font-bold tabular-nums">{formatUsdAs(unitUsd, code, catalog.tasas)}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 border-t border-line pt-4">
              <RateTicker />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
