import { Link } from "react-router";

export function NotFoundPage() {
  return (
    <div className="shell grid min-h-[80vh] place-items-center pb-24 pt-32 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-accent">404</p>
        <h1 className="mt-4 text-3xl font-bold">No encontramos esta página</h1>
        <div className="mt-6 flex justify-center gap-3">
          <Link to="/" className="rounded-full border border-line px-6 py-3 text-sm font-bold hover:border-accent">
            Ir al inicio
          </Link>
          <Link to="/tienda" className="rounded-full bg-flame-600 px-6 py-3 text-sm font-bold text-white hover:bg-flame-700">
            Ir a la tienda
          </Link>
        </div>
      </div>
    </div>
  );
}
