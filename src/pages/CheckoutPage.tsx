import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "motion/react";
import { ArrowLeft, CircleAlert, CircleCheck, LoaderCircle, MessageCircle, ShieldCheck } from "lucide-react";
import { ProductVisual } from "../components/shop/ProductVisual";
import { useCartDetails } from "../hooks/useCartDetails";
import type { CartItem } from "../hooks/useCartDetails";
import { useCatalog } from "../hooks/useCatalog";
import { isDemoMode, OrderError, submitOrder } from "../lib/api";
import { computeTotals, currencyMeta, formatMoney, formatUsdAs } from "../lib/pricing";
import type { Catalog, OrderConfirmation, OrderRequest, PaymentMethod } from "../lib/schema";
import { useCart } from "../store/cart";

const inputClass =
  "w-full rounded-xl border border-line bg-bg px-4 py-3 text-[0.95rem] text-fg placeholder:text-muted/70 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15";

type Receipt = { confirmation: OrderConfirmation; whatsappUrl: string; pago: PaymentMethod };

export function CheckoutPage() {
  const { data: catalog } = useCatalog();
  const queryClient = useQueryClient();
  const clear = useCart((state) => state.clear);
  const { items, hasProblems } = useCartDetails(catalog);
  const [pagoId, setPagoId] = useState("");
  const [entregaId, setEntregaId] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const pago = catalog?.pagos.find((method) => method.id === pagoId) ?? catalog?.pagos[0];
  const entrega = catalog?.entregas.find((method) => method.id === entregaId) ?? catalog?.entregas[0];

  const mutation = useMutation({
    mutationFn: (payload: { order: OrderRequest; estimate: { totalUsd: number; tasaBs: number } }) =>
      submitOrder(payload.order, payload.estimate),
    // Pase lo que pase, se vuelve a leer el inventario: el stock pudo cambiar.
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["catalogo"] }),
  });

  if (receipt && catalog) {
    return <Confirmation receipt={receipt} catalog={catalog} />;
  }

  if (!catalog) {
    return (
      <div className="shell pb-24 pt-32">
        <div className="h-96 animate-pulse rounded-[2rem] border border-line bg-surface" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="shell grid min-h-[70vh] place-items-center pb-24 pt-32 text-center">
        <div>
          <h1 className="text-3xl font-bold">No hay productos en tu carrito</h1>
          <p className="mt-2 text-muted">Agrega lo que necesitas y vuelve para completar el pedido.</p>
          <Link
            to="/tienda"
            className="mt-6 inline-flex rounded-full bg-flame-600 px-6 py-3 text-sm font-bold text-white hover:bg-flame-700"
          >
            Ir a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const totals = computeTotals(
    items.map((item) => ({ unitUsd: item.unitUsd, cantidad: item.line.cantidad })),
    catalog,
    pago,
    entrega,
  );
  const payCurrency = pago?.moneda ?? "USD";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!catalog || !pago || !entrega || hasProblems) return;
    const form = new FormData(event.currentTarget);
    const text = (name: string) => String(form.get(name) ?? "").trim();

    const order: OrderRequest = {
      cliente: {
        nombre: text("nombre"),
        telefono: text("telefono"),
        documento: text("documento"),
        direccion: text("direccion"),
        notas: text("notas"),
      },
      pagoId: pago.id,
      entregaId: entrega.id,
      items: items.map((item) => item.line),
    };

    mutation.mutate(
      { order, estimate: { totalUsd: totals.totalUsd, tasaBs: catalog.tasas.VES } },
      {
        onSuccess: (confirmation) => {
          setReceipt({
            confirmation,
            pago,
            whatsappUrl: buildWhatsappUrl(catalog, confirmation, order, items, pago.nombre, entrega.nombre),
          });
          clear();
          window.scrollTo({ top: 0 });
        },
      },
    );
  }

  const soldOut = mutation.error instanceof OrderError ? mutation.error.agotados : [];

  return (
    <div className="shell pb-20 pt-28 lg:pb-28 lg:pt-32">
      <Link to="/tienda" className="inline-flex items-center gap-2 text-sm font-bold text-muted hover:text-accent">
        <ArrowLeft className="size-4" />
        Seguir comprando
      </Link>
      <h1 className="mt-4 text-4xl font-extrabold">Completa tu pedido</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
        <div className="space-y-6">
          <Panel step={1} title="Tus datos">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nombre o razón social" htmlFor="nombre">
                <input id="nombre" name="nombre" required maxLength={120} autoComplete="name" className={inputClass} />
              </Field>
              <Field label="Teléfono (WhatsApp)" htmlFor="telefono">
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  required
                  maxLength={30}
                  autoComplete="tel"
                  placeholder="0414 000 0000"
                  className={inputClass}
                />
              </Field>
              <Field label="Cédula o RIF (opcional)" htmlFor="documento" className="sm:col-span-2">
                <input id="documento" name="documento" maxLength={30} placeholder="V-00000000 / J-00000000-0" className={inputClass} />
              </Field>
            </div>
          </Panel>

          <Panel step={2} title="Entrega">
            <div className="grid gap-3">
              {catalog.entregas.map((method) => (
                <Choice
                  key={method.id}
                  name="entrega"
                  checked={method.id === entrega?.id}
                  onChange={() => setEntregaId(method.id)}
                  title={method.nombre}
                  detail={method.detalle}
                  aside={method.costoUsd > 0 ? formatUsdAs(method.costoUsd, payCurrency, catalog.tasas) : ""}
                />
              ))}
            </div>
            {entrega?.requiereDireccion && (
              <Field label="Dirección de entrega" htmlFor="direccion" className="mt-5">
                <textarea
                  id="direccion"
                  name="direccion"
                  required
                  rows={2}
                  maxLength={300}
                  placeholder="Estado, ciudad, dirección o agencia de encomienda"
                  className={`${inputClass} resize-none`}
                />
              </Field>
            )}
          </Panel>

          <Panel step={3} title="Forma de pago">
            <div className="grid gap-3 sm:grid-cols-2">
              {catalog.pagos.map((method) => (
                <Choice
                  key={method.id}
                  name="pago"
                  checked={method.id === pago?.id}
                  onChange={() => setPagoId(method.id)}
                  title={method.nombre}
                  detail={`Pagas en ${currencyMeta[method.moneda].short}`}
                />
              ))}
            </div>
            {pago?.instrucciones && <p className="mt-4 text-sm text-muted">{pago.instrucciones}</p>}
            <Field label="Notas del pedido (opcional)" htmlFor="notas" className="mt-5">
              <textarea id="notas" name="notas" rows={2} maxLength={500} className={`${inputClass} resize-none`} />
            </Field>
          </Panel>
        </div>

        {/* Resumen */}
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[2rem] border border-line bg-surface p-6 shadow-2xl shadow-navy-900/10 sm:p-8">
            <h2 className="text-xl font-bold">Resumen</h2>
            <ul className="mt-5 divide-y divide-line">
              {items.map(({ line, product, unitUsd, ok, max }) => (
                <li key={`${line.sku}|${line.talla}`} className="flex items-center gap-3 py-3">
                  {product && <ProductVisual product={product} size="thumb" className="size-12 shrink-0 rounded-xl" />}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{product?.nombre ?? line.sku}</p>
                    <p className="text-xs text-muted">
                      {line.cantidad} × {formatUsdAs(unitUsd, payCurrency, catalog.tasas)}
                      {line.talla ? ` · Talla ${line.talla}` : ""}
                    </p>
                    {(!ok || soldOut.includes(line.sku)) && (
                      <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                        {max === 0 ? "Agotado: quítalo del carrito" : `Solo quedan ${max}`}
                      </p>
                    )}
                  </div>
                  <span className="text-sm font-bold tabular-nums">
                    {formatUsdAs(unitUsd * line.cantidad, payCurrency, catalog.tasas)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
              <Row label="Subtotal" value={formatUsdAs(totals.subtotalUsd, payCurrency, catalog.tasas)} />
              {totals.ivaUsd > 0 && (
                <Row
                  label={`IVA (${catalog.impuestos.ivaPorcentaje}%)`}
                  value={formatUsdAs(totals.ivaUsd, payCurrency, catalog.tasas)}
                />
              )}
              {totals.envioUsd > 0 && (
                <Row label="Entrega" value={formatUsdAs(totals.envioUsd, payCurrency, catalog.tasas)} />
              )}
              {totals.igtfUsd > 0 && (
                <Row
                  label={`IGTF (${catalog.impuestos.igtfPorcentaje}%) por pago en divisas`}
                  value={formatUsdAs(totals.igtfUsd, payCurrency, catalog.tasas)}
                />
              )}
            </dl>

            <div className="mt-4 flex items-end justify-between border-t border-line pt-4">
              <span className="font-bold">Total a pagar</span>
              <span className="text-right">
                <span className="block font-display text-3xl font-bold tabular-nums">
                  {formatUsdAs(totals.totalUsd, payCurrency, catalog.tasas)}
                </span>
                <span className="text-xs text-muted tabular-nums">
                  {formatUsdAs(totals.totalUsd, payCurrency === "VES" ? "USD" : "VES", catalog.tasas)}
                  {payCurrency !== "VES" && " a tasa BCV"}
                </span>
              </span>
            </div>
            {totals.ivaIncluidoUsd > 0 && (
              <p className="mt-2 text-right text-xs text-muted">
                Incluye IVA ({catalog.impuestos.ivaPorcentaje}%):{" "}
                {formatUsdAs(totals.ivaIncluidoUsd, payCurrency, catalog.tasas)}
              </p>
            )}

            {mutation.isError && (
              <p role="alert" className="mt-5 flex gap-2.5 rounded-2xl bg-amber-500/15 p-4 text-sm font-semibold text-amber-900 dark:text-amber-200">
                <CircleAlert className="mt-0.5 size-4 shrink-0" />
                {mutation.error instanceof OrderError
                  ? mutation.error.message
                  : "No pudimos registrar el pedido. Revisa tu conexión e inténtalo de nuevo."}
              </p>
            )}

            <button
              type="submit"
              disabled={mutation.isPending || hasProblems || !pago || !entrega}
              className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-flame-600 px-6 py-4 text-[0.95rem] font-bold text-white shadow-xl shadow-flame-600/30 transition hover:bg-flame-700 disabled:cursor-not-allowed disabled:bg-muted/50 disabled:shadow-none"
            >
              {mutation.isPending ? (
                <>
                  <LoaderCircle className="size-[18px] animate-spin" />
                  Registrando pedido…
                </>
              ) : (
                "Confirmar pedido"
              )}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-muted">
              <ShieldCheck className="size-3.5" />
              El total se confirma con el precio y el stock del momento.
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function buildWhatsappUrl(
  catalog: Catalog,
  confirmation: OrderConfirmation,
  order: OrderRequest,
  items: CartItem[],
  pagoNombre: string,
  entregaNombre: string,
): string {
  const phone = catalog.tienda.whatsapp.replace(/\D/g, "");
  if (!phone) return "";
  const lines = items.map(
    ({ line, product }) =>
      `• ${line.cantidad} × ${product?.nombre ?? line.sku}${line.talla ? ` (talla ${line.talla})` : ""} — Ref. ${line.sku}`,
  );
  const message = [
    `Hola ${catalog.tienda.nombre}, hice el pedido *${confirmation.numero}*.`,
    "",
    ...lines,
    "",
    `Total: ${formatMoney(confirmation.totalUsd, "USD")} (${formatMoney(confirmation.totalBs, "VES")})`,
    `Pago: ${pagoNombre}`,
    `Entrega: ${entregaNombre}`,
    `Nombre: ${order.cliente.nombre}`,
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

function Confirmation({ receipt, catalog }: { receipt: Receipt; catalog: Catalog }) {
  const { confirmation, whatsappUrl, pago } = receipt;
  return (
    <div className="shell grid min-h-[80vh] place-items-center pb-24 pt-32">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl rounded-[2rem] border border-line bg-surface p-8 text-center shadow-2xl shadow-navy-900/10 sm:p-12"
      >
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.15 }}
          className="mx-auto grid size-20 place-items-center rounded-full bg-flame-600 text-white shadow-xl shadow-flame-600/40"
        >
          <CircleCheck className="size-10" />
        </motion.span>
        <h1 className="mt-6 text-3xl font-extrabold">¡Pedido registrado!</h1>
        <p className="mt-2 text-muted">
          Tu número de pedido es <strong className="font-bold text-fg">{confirmation.numero}</strong>
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line text-left">
          <div className="bg-bg p-5">
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">Total en dólares</dt>
            <dd className="mt-1 font-display text-2xl font-bold tabular-nums">
              {formatMoney(confirmation.totalUsd, "USD")}
            </dd>
          </div>
          <div className="bg-bg p-5">
            <dt className="text-xs font-bold uppercase tracking-wider text-muted">Total en bolívares</dt>
            <dd className="mt-1 font-display text-2xl font-bold tabular-nums">
              {formatMoney(confirmation.totalBs, "VES")}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs text-muted">
          Tasa aplicada: {formatMoney(confirmation.tasaBs, "VES")} por dólar · Pago: {pago.nombre}
        </p>
        {pago.instrucciones && <p className="mt-4 text-sm text-muted">{pago.instrucciones}</p>}
        {isDemoMode && (
          <p className="mt-4 rounded-xl bg-amber-500/15 p-3 text-xs font-bold text-amber-800 dark:text-amber-300">
            Modo demo: este pedido no se guardó en ninguna hoja.
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-flame-600 px-7 py-3.5 text-[0.95rem] font-bold text-white shadow-xl shadow-flame-600/30 hover:bg-flame-700"
            >
              <MessageCircle className="size-[18px]" />
              Enviar por WhatsApp
            </a>
          )}
          <Link
            to="/tienda"
            className="inline-flex items-center justify-center rounded-full border border-line px-7 py-3.5 text-[0.95rem] font-bold hover:border-accent hover:text-accent"
          >
            Volver a la tienda
          </Link>
        </div>
        <p className="mt-6 text-xs text-muted">{catalog.tienda.nombre} confirmará tu pedido y los datos de pago.</p>
      </motion.div>
    </div>
  );
}

function Panel({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[2rem] border border-line bg-surface p-6 sm:p-8">
      <h2 className="flex items-center gap-3 text-xl font-bold">
        <span className="grid size-8 place-items-center rounded-full bg-navy-700 font-display text-sm text-white">
          {step}
        </span>
        {title}
      </h2>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-bold">
        {label}
      </label>
      {children}
    </div>
  );
}

function Choice({
  name,
  checked,
  onChange,
  title,
  detail,
  aside = "",
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  title: string;
  detail: string;
  aside?: string;
}) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3.5 rounded-2xl border p-4 transition ${
        checked ? "border-accent bg-accent/5 ring-4 ring-accent/10" : "border-line bg-bg hover:border-primary/50"
      }`}
    >
      <input type="radio" name={name} checked={checked} onChange={onChange} className="size-4 accent-flame-600" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold">{title}</span>
        {detail && <span className="block text-xs text-muted">{detail}</span>}
      </span>
      {aside && <span className="text-sm font-bold tabular-nums">{aside}</span>}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd className="font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
