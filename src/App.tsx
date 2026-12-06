import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, MemoryRouter, Outlet, Route, Routes, useLocation } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { CartDrawer } from "./components/shop/CartDrawer";
import { useTheme } from "./hooks/useTheme";
import { LandingPage } from "./pages/LandingPage";

// Las páginas de la tienda se descargan solo cuando se visitan.
const ShopPage = lazy(() => import("./pages/ShopPage").then((m) => ({ default: m.ShopPage })));
const ProductPage = lazy(() => import("./pages/ProductPage").then((m) => ({ default: m.ProductPage })));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage").then((m) => ({ default: m.CheckoutPage })));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })));

const queryClient = new QueryClient();

// En producción se usa BrowserRouter (URLs limpias). "memory" es solo para vistas previas embebidas.
const Router = import.meta.env.VITE_ROUTER === "memory" ? MemoryRouter : BrowserRouter;

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Con llaves: en navegadores recientes scrollTo devuelve una promesa y un efecto no debe retornarla.
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

function Layout() {
  const { theme, toggle } = useTheme();
  return (
    <>
      <ScrollToTop />
      <Navbar theme={theme} onToggleTheme={toggle} />
      <main className="min-h-screen">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      {/* reducedMotion="user" respeta la preferencia de "reducir movimiento" del sistema. */}
      <MotionConfig reducedMotion="user">
        <Router>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<LandingPage />} />
              <Route path="tienda" element={<ShopPage />} />
              <Route path="producto/:sku" element={<ProductPage />} />
              <Route path="checkout" element={<CheckoutPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Router>
      </MotionConfig>
    </QueryClientProvider>
  );
}
