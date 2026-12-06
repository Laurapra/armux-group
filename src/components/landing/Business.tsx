import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { businessCards, businessPerks } from "../../data/content";
import { ArmuxMark } from "../Logo";
import { Reveal } from "../ui/Reveal";

export function Business() {
  return (
    <section id="empresas" className="py-20 lg:py-28">
      <div className="shell">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-navy-950 via-navy-800 to-navy-600 px-6 py-14 text-white shadow-2xl shadow-navy-900/30 sm:px-12 lg:px-16 lg:py-20">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute inset-0 bg-dots text-white/[0.06]" />
              <div className="absolute -right-24 -top-24 size-96 rounded-full bg-flame-500/30 blur-[100px]" />
              <ArmuxMark tone="current" className="absolute -bottom-16 -left-16 w-[28rem] text-white/[0.04]" />
            </div>

            <div className="relative grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.22em] text-flame-400">
                  <span className="h-px w-8 bg-flame-400" />
                  Empresas y mayoristas
                </p>
                <h2 className="mt-4 text-3xl font-bold leading-[1.1] sm:text-4xl lg:text-5xl">
                  Dotación completa para tu equipo, con{" "}
                  <span className="text-flame-400">un solo proveedor</span>
                </h2>
                <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                  {businessPerks.map((perk) => (
                    <li key={perk} className="flex items-start gap-3 text-[0.95rem] text-white/85">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-flame-500">
                        <Check className="size-3" strokeWidth={3.5} />
                      </span>
                      {perk}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contacto"
                  className="group mt-10 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-[0.95rem] font-bold text-navy-900 transition hover:-translate-y-0.5 hover:bg-flame-500 hover:text-white"
                >
                  Hablar con un asesor
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </a>
              </div>

              <ul className="space-y-4">
                {businessCards.map((card, index) => (
                  <motion.li
                    key={card.title}
                    initial={{ opacity: 0, x: 50 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.7, delay: 0.15 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur-md transition-colors hover:bg-white/[0.12] ${
                      index === 1 ? "lg:translate-x-8" : ""
                    }`}
                  >
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-flame-400 to-flame-600">
                      <card.icon className="size-6" strokeWidth={1.9} />
                    </span>
                    <div>
                      <h3 className="text-base font-bold">{card.title}</h3>
                      <p className="mt-0.5 text-sm text-white/70">{card.text}</p>
                    </div>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
