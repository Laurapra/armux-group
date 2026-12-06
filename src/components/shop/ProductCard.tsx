import { Link } from "react-router";
import { ArrowRight, ShoppingCart } from "lucide-react";
import { discountPercent, maxQuantity, unitPriceUsd } from "../../lib/pricing";
import type { Catalog, Product } from "../../lib/schema";
import { useCart } from "../../store/cart";
import { Price } from "./Price";
import { ProductVisual } from "./ProductVisual";
import { StockBadge } from "./StockBadge";

type ProductCardProps = { product: Product; catalog: Catalog };

export function ProductCard({ product, catalog }: ProductCardProps) {
  const add = useCart((state) => state.add);
  const discount = discountPercent(product);
  const needsSize = product.tallas.length > 0;
  const href = `/producto/${encodeURIComponent(product.sku)}`;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface transition-shadow duration-300 hover:shadow-2xl hover:shadow-navy-900/15 ${
        product.disponible ? "" : "opacity-75"
      }`}
    >
      <Link to={href} aria-label={product.nombre} className="relative block">
        <ProductVisual product={product} className={`h-52 ${product.disponible ? "" : "grayscale"}`} />
        {discount > 0 && product.disponible && (
          <span className="absolute left-4 top-4 rounded-full bg-flame-600 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-wider text-white">
            −{discount}%
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-xs font-bold uppercase tracking-[0.16em] text-accent">{product.categoria}</p>
          <StockBadge product={product} lowStock={catalog.tienda.stockBajo} />
        </div>

        <h3 className="mt-2.5 text-lg font-bold leading-snug">
          <Link to={href} className="hover:text-accent">
            {product.nombre}
          </Link>
        </h3>
        <p className="mt-1 text-xs font-medium text-muted">
          {[product.marca, `Ref. ${product.sku}`].filter(Boolean).join(" · ")}
        </p>

        <div className="mt-4 flex-1">
          <Price
            usd={unitPriceUsd(product)}
            beforeUsd={product.precioUsd}
            rates={catalog.tasas}
            currencies={catalog.monedas}
          />
        </div>

        {!product.disponible ? (
          <span className="mt-5 inline-flex items-center justify-center rounded-2xl border border-dashed border-line px-5 py-3 text-sm font-bold text-muted">
            Agotado por ahora
          </span>
        ) : needsSize ? (
          <Link
            to={href}
            className="mt-5 inline-flex items-center justify-between rounded-2xl border border-line px-5 py-3 text-sm font-bold transition group-hover:border-flame-600 group-hover:bg-flame-600 group-hover:text-white"
          >
            Elegir talla
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => add(product.sku, "", 1, maxQuantity(product))}
            className="mt-5 inline-flex items-center justify-between rounded-2xl border border-line px-5 py-3 text-sm font-bold transition group-hover:border-flame-600 group-hover:bg-flame-600 group-hover:text-white"
          >
            Agregar al carrito
            <ShoppingCart className="size-4" />
          </button>
        )}
      </div>
    </article>
  );
}
