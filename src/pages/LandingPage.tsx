import { Business } from "../components/landing/Business";
import { Categories } from "../components/landing/Categories";
import { Contact } from "../components/landing/Contact";
import { Hero } from "../components/landing/Hero";
import { Marquee } from "../components/landing/Marquee";
import { Process } from "../components/landing/Process";
import { Products } from "../components/landing/Products";
import { WhyUs } from "../components/landing/WhyUs";

export function LandingPage() {
  return (
    <>
      <Hero />
      <Marquee />
      <Categories />
      <WhyUs />
      <Products />
      <Process />
      <Business />
      <Contact />
    </>
  );
}
