import { CountdownTeaser } from "@/components/landing/CountdownTeaser";
import { Faq } from "@/components/landing/Faq";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Marquee } from "@/components/landing/Marquee";
import { Navbar } from "@/components/landing/Navbar";
import { PainPoints } from "@/components/landing/PainPoints";
import { Testimonials } from "@/components/landing/Testimonials";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <PainPoints />
        <Features />
        <HowItWorks />
        <CountdownTeaser />
        <Testimonials />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
