import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StarField from "@/components/StarField";
import SmoothScroll from "@/components/SmoothScroll";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";
import Reviews from "@/components/sections/Reviews";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <StarField />
      <Navbar />
      <main id="main" className="relative z-0">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Services />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      {/* cinematic letterbox intro (pure CSS, so it never blocks the page if JS is slow) */}
      <div aria-hidden className="letterbox letterbox-top" />
      <div aria-hidden className="letterbox letterbox-bottom" />
    </>
  );
}
