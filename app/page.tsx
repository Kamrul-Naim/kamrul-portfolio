import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/site/Loader";
import Cursor from "@/components/site/Cursor";
import CollabButton from "@/components/site/CollabButton";
import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Skills from "@/components/sections/Skills";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";
import Process from "@/components/sections/Process";
import Reviews from "@/components/sections/Reviews";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Loader />
      <SmoothScroll />
      <Navbar />
      <main id="main" className="relative z-0">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Services />
        <Process />
        <Reviews />
        <Contact />
      </main>
      <Footer />
      <CollabButton />
      <Cursor />
      <div aria-hidden className="grain" />
    </>
  );
}
