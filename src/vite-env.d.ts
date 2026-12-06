/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de la aplicación web de Apps Script (termina en /exec). Vacío = modo demo. */
  readonly VITE_SHEETS_API_URL?: string;
  /** Cada cuántos segundos se vuelve a consultar el inventario. */
  readonly VITE_REFRESH_SECONDS?: string;
  /** "memory" solo para vistas previas embebidas; en producción se deja vacío. */
  readonly VITE_ROUTER?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
