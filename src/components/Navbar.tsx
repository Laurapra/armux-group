import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import { Menu, ShoppingCart, Store, X } from "lucide-react";
import { nav } from "../data/content";
import { useCart } from "../store/cart";
import type { Theme } from "../hooks/useTheme";
import { Logo } from "./Logo";
import { CurrencySwitcher } from "./shop/CurrencySwitcher";
import { ThemeToggle } from "./ThemeToggle";

type NavbarProps = {
  theme: Theme;
  onToggleTheme: () => void;
};

const linkClass =
  "rounded-full px-4 py-2 text-sm font-semibold text-muted transition-colors hover:bg-surface-2 hover:text-fg";

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const { pathname } = useLocation();
  const onLanding = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const count = useCart((state) => state.lines.reduce((sum, line) => sum + line.cantidad, 0));
  const openCart = useCart((state) => state.setOpen);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-all duration-300 ${
          scrolled || open
            ? "border-b border-line bg-bg/80 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="shell flex h-[4.5rem] items-center justify-between gap-4">
          <Link to="/" aria-label="ARMUX GROUP, inicio">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
            <NavLink
              to="/tienda"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${
                  isActive ? "bg-navy-700 text-white" : "text-fg hover:bg-surface-2"
                }`
              }
            >
              <Store className="size-4" />
              Tienda
            </NavLink>
            {onLanding ? (
              nav.map((item) => (
                <a key={item.href} href={item.href} className={linkClass}>
                  {item.label}
                </a>
              ))
            ) : (
              <Link to="/" className={linkClass}>
                Inicio
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <CurrencySwitcher />
            <span className="hidden sm:block">
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </span>
            <button
              type="button"
              onClick={() => openCart(true)}
              aria-label={`Abrir carrito, ${count} ${count === 1 ? "producto" : "productos"}`}
              className="relative grid size-10 place-items-center rounded-full bg-flame-600 text-white shadow-lg shadow-flame-600/25 transition hover:bg-flame-700"
            >
              <ShoppingCart className="size-[18px]" />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 16 }}
                    className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-navy-900 px-1 text-[0.7rem] font-bold text-white ring-2 ring-bg dark:bg-white dark:text-navy-900"
                  >
                    {count > 99 ? "99+" : count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              className="grid size-10 place-items-center rounded-full border border-line bg-surface text-fg lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              aria-label="Móvil"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden lg:hidden"
            >
              <div className="shell flex flex-col gap-1 pb-6 pt-2">
                <Link to="/tienda" className="rounded-xl bg-navy-700 px-4 py-3 text-base font-bold text-white">
                  Tienda
                </Link>
                {onLanding ? (
                  nav.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="rounded-xl px-4 py-3 text-base font-semibold text-fg hover:bg-surface-2"
                    >
                      {item.label}
                    </a>
                  ))
                ) : (
                  <Link to="/" className="rounded-xl px-4 py-3 text-base font-semibold text-fg hover:bg-surface-2">
                    Inicio
                  </Link>
                )}
                <div className="mt-3 flex items-center justify-between rounded-xl border border-line px-4 py-3 sm:hidden">
                  <span className="text-sm font-semibold text-muted">Tema</span>
                  <ThemeToggle theme={theme} onToggle={onToggleTheme} />
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        style={{ scaleX: progress }}
        className="h-[3px] origin-left bg-gradient-to-r from-flame-500 to-flame-400"
      />
    </header>
  );
}
