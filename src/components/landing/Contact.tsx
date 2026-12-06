import { useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CircleCheck, Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { categories, site } from "../../data/content";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

const inputClass =
  "w-full rounded-xl border border-line bg-bg px-4 py-3 text-[0.95rem] text-fg placeholder:text-muted/70 transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15";

const contactItems = [
  { icon: Phone, label: "Teléfono", value: site.phone },
  { icon: Mail, label: "Correo", value: site.email },
  { icon: MapPin, label: "Dirección", value: site.address },
  { icon: Clock, label: "Horario", value: site.hours },
];

export function Contact() {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    // Si hay WhatsApp configurado en content.ts, abre el chat con la solicitud ya escrita.
    // Aquí es donde conectarías tu backend, EmailJS, Formspree, etc.
    if (site.whatsapp) {
      const text = [
        `Hola ARMUX GROUP, soy ${data.get("nombre")} de ${data.get("empresa") || "—"}.`,
        `Me interesa: ${data.get("categoria")}.`,
        `${data.get("mensaje") || ""}`,
        `Mi teléfono: ${data.get("telefono")}`,
      ].join("\n");
      window.open(`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    }
    setSent(true);
  }

  return (
    <section id="contacto" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div aria-hidden="true" className="absolute inset-0 bg-grid mask-fade opacity-50" />

      <div className="shell relative grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <SectionHeading
            eyebrow="Contacto"
            title={
              <>
                Cotiza hoy, <span className="text-accent">protege mañana</span>
              </>
            }
            description="Cuéntanos qué necesitas y un asesor te responde con precios y disponibilidad."
          />

          <ul className="mt-10 space-y-3">
            {contactItems.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.08} y={18}>
                <li className="flex items-center gap-4 rounded-2xl border border-line bg-bg p-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface-2 text-primary">
                    <item.icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-muted">{item.label}</p>
                    <p className="font-semibold">{item.value}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal delay={0.1}>
          <div className="relative rounded-[2rem] border border-line bg-bg p-6 shadow-2xl shadow-navy-900/10 sm:p-9">
            <span
              aria-hidden="true"
              className="absolute -top-px left-10 right-10 h-[3px] rounded-full bg-gradient-to-r from-flame-600 via-flame-400 to-navy-500"
            />
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div
                  key="ok"
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="grid min-h-[26rem] place-items-center text-center"
                >
                  <div>
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 240, damping: 14, delay: 0.1 }}
                      className="mx-auto grid size-20 place-items-center rounded-full bg-flame-600 text-white shadow-xl shadow-flame-600/40"
                    >
                      <CircleCheck className="size-10" />
                    </motion.span>
                    <h3 className="mt-6 text-2xl font-bold">¡Solicitud lista!</h3>
                    <p className="mx-auto mt-2 max-w-sm text-muted">
                      Gracias por escribirnos. Un asesor de ARMUX GROUP te contactará muy pronto.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSent(false)}
                      className="mt-6 text-sm font-bold text-primary hover:underline"
                    >
                      Enviar otra solicitud
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  onSubmit={handleSubmit}
                  exit={{ opacity: 0, y: -10 }}
                  className="grid gap-5 sm:grid-cols-2"
                >
                  <Field label="Nombre" htmlFor="nombre">
                    <input id="nombre" name="nombre" required autoComplete="name" placeholder="Tu nombre" className={inputClass} />
                  </Field>
                  <Field label="Empresa" htmlFor="empresa">
                    <input id="empresa" name="empresa" autoComplete="organization" placeholder="Nombre de la empresa" className={inputClass} />
                  </Field>
                  <Field label="Teléfono" htmlFor="telefono">
                    <input id="telefono" name="telefono" type="tel" required autoComplete="tel" placeholder="Número de contacto" className={inputClass} />
                  </Field>
                  <Field label="Categoría de interés" htmlFor="categoria">
                    <select id="categoria" name="categoria" className={inputClass} defaultValue={categories[0].title}>
                      {categories.map((category) => (
                        <option key={category.title}>{category.title}</option>
                      ))}
                      <option>Varias categorías</option>
                    </select>
                  </Field>
                  <Field label="¿Qué necesitas?" htmlFor="mensaje" className="sm:col-span-2">
                    <textarea
                      id="mensaje"
                      name="mensaje"
                      rows={4}
                      placeholder="Referencias, tallas, cantidades…"
                      className={`${inputClass} resize-none`}
                    />
                  </Field>
                  <button
                    type="submit"
                    className="group inline-flex items-center justify-center gap-2 rounded-xl bg-flame-600 px-7 py-4 text-[0.95rem] font-bold text-white shadow-xl shadow-flame-600/30 transition hover:bg-flame-700 sm:col-span-2"
                  >
                    Enviar solicitud
                    <Send className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </Reveal>
      </div>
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
