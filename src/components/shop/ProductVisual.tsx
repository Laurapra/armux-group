import { useState } from "react";
import type { Product } from "../../lib/schema";
import { iconForCategory } from "./categoryIcon";

type ProductVisualProps = {
  product: Product;
  className?: string;
  size?: "card" | "detail" | "thumb";
};

/** Foto del producto (columna imagen_url de la hoja) o, si no hay, un ícono de su categoría. */
export function ProductVisual({ product, className = "", size = "card" }: ProductVisualProps) {
  const [failed, setFailed] = useState(false);
  const Icon = iconForCategory(product.categoria);
  const showImage = product.imagen !== "" && !failed;

  const circle = size === "detail" ? "size-64" : size === "thumb" ? "size-10" : "size-40";
  const icon = size === "detail" ? "size-32" : size === "thumb" ? "size-5" : "size-20";

  return (
    <div
      className={`relative grid place-items-center overflow-hidden bg-gradient-to-br from-surface-2 to-bg ${className}`}
    >
      {showImage ? (
        <img
          src={product.imagen}
          alt={product.nombre}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <>
          {size !== "thumb" && <div className="absolute inset-0 bg-dots text-primary/10" />}
          <div
            className={`absolute rounded-full bg-gradient-to-br from-navy-700 to-navy-500 transition-transform duration-500 ${circle} ${
              size === "card" ? "group-hover:scale-[2.6]" : ""
            }`}
          />
          <Icon
            className={`relative text-white transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 ${icon}`}
            strokeWidth={1.4}
          />
        </>
      )}
    </div>
  );
}
