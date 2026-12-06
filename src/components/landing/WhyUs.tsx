import { motion } from "motion/react";
import { bigStats, reasons } from "../../data/content";
import { ArmuxMark } from "../Logo";
import { Counter } from "../ui/Counter";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";

export function WhyUs() {
  return (
    <section id="nosotros" className="relative overflow-hidden bg-surface py-20 lg:py-28">
      <div aria-hidden="true" className="absolute right-0 top-0 h-72 w-72 bg-dots text-primary/15" />

      <div className="shell relative grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <SectionHeading
            eyebrow="Por qué Armux"
            title={
              <>
                Un aliado que entiende <span className="text-accent">tu operación</span>
              </>
            }
            description="No solo vendemos elementos de seguridad: te acompañamos a elegir la protección correcta para cada tarea y a tenerla a tiempo."
          />

          <Reveal delay={0.15} className="mt-10">
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line">
              {bigStats.map((stat) => (
                <div key={stat.label} className="bg-bg p-6">
                  <dd className="font-display text-3xl font-bold text-primary sm:text-4xl">
                    <Counter value={stat.value} suffix={stat.suffix} />
                  </dd>
                  <dt className="mt-1 text-sm font-medium text-muted">{stat.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2">
          {reasons.map((reason, index) => (
            <motion.li
              key={reason.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={`group relative overflow-hidden rounded-3xl border border-line bg-bg p-7 transition duration-300 hover:border-accent/50 ${
                index % 2 === 1 ? "sm:translate-y-10" : ""
              }`}
            >
              <ArmuxMark
                tone="current"
                className="absolute -bottom-4 -right-6 w-36 text-fg/[0.04] transition duration-500 group-hover:scale-110 group-hover:text-accent/15"
              />
              <span className="relative grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-flame-400 to-flame-600 text-white shadow-lg shadow-flame-600/30">
                <reason.icon className="size-6" strokeWidth={1.9} />
              </span>
              <h3 className="relative mt-6 text-xl font-bold">{reason.title}</h3>
              <p className="relative mt-2.5 leading-relaxed text-muted">{reason.description}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
