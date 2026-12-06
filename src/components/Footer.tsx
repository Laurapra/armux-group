import { Link } from "react-router";
import { ArrowUp } from "lucide-react";
import { categories, site } from "../data/content";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-bg pt-16">
      <div className="shell grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            Elementos de protección personal, calzado de seguridad y dotación industrial para empresas que
            cuidan a su gente.
          </p>
        </div>

        <FooterColumn title="Navegación">
          <FooterLink to="/">Inicio</FooterLink>
          <FooterLink to="/tienda">Tienda</FooterLink>
          <FooterLink to="/checkout">Mi pedido</FooterLink>
        </FooterColumn>

        <FooterColumn title="Categorías">
          {categories.slice(0, 5).map((category) => (
            <FooterLink key={category.title} to={`/tienda?categoria=${encodeURIComponent(category.title)}`}>
              {category.title}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title="Contacto">
          <li className="text-sm text-muted">{site.phone}</li>
          <li className="text-sm text-muted">{site.email}</li>
          <li className="text-sm text-muted">{site.address}</li>
        </FooterColumn>
      </div>

      <div className="shell mt-14">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-6 text-sm text-muted">
        <p>
          © {new Date().getFullYear()} {site.name}. Todos los derechos reservados.
        </p>
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group inline-flex items-center gap-2 font-bold text-fg hover:text-accent"
        >
          Volver arriba
          <span className="grid size-8 place-items-center rounded-full border border-line transition group-hover:-translate-y-0.5 group-hover:border-accent">
            <ArrowUp className="size-4" />
          </span>
        </button>
        </div>
      </div>

      {/* Marca de agua */}
      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.22em] select-none text-center font-brand text-[19vw] font-bold uppercase leading-none tracking-[0.06em] text-fg/[0.045]"
      >
        Armux
      </p>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-sm font-bold uppercase tracking-[0.18em]">{title}</h3>
      <ul className="mt-5 space-y-3">{children}</ul>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-sm text-muted transition-colors hover:text-accent">
        {children}
      </Link>
    </li>
  );
}
