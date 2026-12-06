import type { Product } from "../../lib/schema";

type StockBadgeProps = { product: Product; lowStock: number };

export function StockBadge({ product, lowStock }: StockBadgeProps) {
  if (!product.disponible) {
    return <Badge tone="out">Agotado</Badge>;
  }
  if (product.cantidad !== null && product.cantidad <= lowStock) {
    return (
      <Badge tone="low">
        {product.cantidad === 1 ? "Última unidad" : `Quedan ${product.cantidad}`}
      </Badge>
    );
  }
  return <Badge tone="in">En stock</Badge>;
}

function Badge({ tone, children }: { tone: "in" | "low" | "out"; children: React.ReactNode }) {
  const styles = {
    in: "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    low: "bg-amber-500/15 text-amber-800 dark:text-amber-300",
    out: "bg-fg/8 text-muted",
  }[tone];
  const dot = { in: "bg-emerald-500", low: "bg-amber-500", out: "bg-muted" }[tone];

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${styles}`}>
      <span className={`size-1.5 rounded-full ${dot}`} />
      {children}
    </span>
  );
}
