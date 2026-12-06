import { Link } from "react-router";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { categories } from "../../data/content";
import { SectionHeading } from "../ui/SectionHeading";

export function Categories() {
  return (
    <section id="categorias" className="py-20 lg:py-28">
      <div className="shell">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Categorías"
            title={
              <>
                Protección de <span className="text-accent">pies a cabeza</span>
              </>
            }
            description="Todas las líneas de EPP en un solo proveedor, listas para cotizar por unidad o por volumen."
          />
          <Link
            to="/tienda"
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline"
          >
            Ver todo el catálogo
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category, index) => (
            <motion.li
              key={category.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: (index % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <Link
                to={`/tienda?categoria=${encodeURIComponent(category.title)}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1.5 hover:border-transparent hover:shadow-2xl hover:shadow-navy-900/15"
              >
                {/* Fondo que aparece al pasar el cursor */}
                <span className="absolute inset-0 bg-gradient-to-br from-navy-900 via-navy-700 to-navy-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="absolute -right-6 -top-6 size-28 rounded-full bg-flame-500/0 blur-2xl transition duration-500 group-hover:bg-flame-500/40" />

                <span className="relative flex items-start justify-between">
                  <span className="grid size-14 place-items-center rounded-2xl bg-surface-2 text-primary transition duration-300 group-hover:bg-flame-600 group-hover:text-white">
                    <category.icon className="size-7" strokeWidth={1.75} />
                  </span>
                  <span className="font-display text-sm font-bold text-muted/60 transition-colors group-hover:text-white/50">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>

                <span className="relative mt-6 block font-display text-lg font-bold leading-snug transition-colors group-hover:text-white">
                  {category.title}
                </span>
                <span className="relative mt-2 block flex-1 text-sm leading-relaxed text-muted transition-colors group-hover:text-white/75">
                  {category.description}
                </span>

                <span className="relative mt-6 flex items-center justify-between border-t border-line pt-4 text-xs font-bold uppercase tracking-wider text-muted transition-colors group-hover:border-white/15 group-hover:text-white/80">
                  {category.items}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
