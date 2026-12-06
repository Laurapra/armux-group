import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { useCatalog } from "../../hooks/useCatalog";
import { ProductCard } from "../shop/ProductCard";
import { RateTicker } from "../shop/RateTicker";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

/** Destacados de la tienda: salen del mismo inventario en vivo (columna "destacado" de la hoja). */
export function Products() {
  const { data: catalog } = useCatalog();
  const featured = catalog
    ? [...catalog.productos]
        .filter((product) => product.disponible)
        .sort((a, b) => Number(b.destacado) - Number(a.destacado))
        .slice(0, 6)
    : [];

  return (
    <section id="productos" className="py-20 lg:py-28">
      <div className="shell">
        <SectionHeading
          align="center"
          eyebrow="Productos destacados"
          title={
            <>
              Lo que más piden <span className="text-accent">nuestros clientes</span>
            </>
          }
          description="Con precio en dólares y bolívares, y el stock que hay en bodega en este momento."
        />

        <div className="mt-8 flex justify-center">
          <RateTicker />
        </div>

        {catalog ? (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product, index) => (
              <li key={product.sku}>
                <Reveal delay={(index % 3) * 0.08} className="h-full">
                  <ProductCard product={product} catalog={catalog} />
                </Reveal>
              </li>
            ))}
          </ul>
        ) : (
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
            {Array.from({ length: 3 }, (_, index) => (
              <li key={index} className="h-[26rem] animate-pulse rounded-3xl border border-line bg-surface" />
            ))}
          </ul>
        )}

        <div className="mt-12 flex justify-center">
          <Link
            to="/tienda"
            className="group inline-flex items-center gap-2 rounded-full bg-navy-700 px-8 py-4 text-[0.95rem] font-bold text-white shadow-xl shadow-navy-900/25 transition hover:-translate-y-0.5 hover:bg-navy-800"
          >
            Ver toda la tienda
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
