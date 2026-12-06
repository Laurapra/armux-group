import { useMemo } from "react";
import { maxQuantity, unitPriceUsd } from "../lib/pricing";
import type { Catalog, OrderLine, Product } from "../lib/schema";
import { useCart } from "../store/cart";

export type CartItem = {
  line: OrderLine;
  product: Product | undefined;
  unitUsd: number;
  max: number;
  /** El producto existe, está disponible y hay unidades suficientes */
  ok: boolean;
};

/** Cruza el carrito con el inventario en vivo: si algo se agota mientras compras, aquí se detecta. */
export function useCartDetails(catalog: Catalog | undefined) {
  const lines = useCart((state) => state.lines);

  return useMemo(() => {
    const bySku = new Map(catalog?.productos.map((product) => [product.sku, product]));
    const items: CartItem[] = lines.map((line) => {
      const product = bySku.get(line.sku);
      const max = product ? maxQuantity(product) : 0;
      return {
        line,
        product,
        unitUsd: product ? unitPriceUsd(product) : 0,
        max,
        ok: Boolean(product) && line.cantidad <= max,
      };
    });
    return {
      items,
      count: lines.reduce((sum, line) => sum + line.cantidad, 0),
      hasProblems: items.some((item) => !item.ok),
    };
  }, [lines, catalog]);
}
