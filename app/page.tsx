import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import Loader from "@/components/site/Loader";
import Cursor from "@/components/site/Cursor";
import CollabButton from "@/components/site/CollabButton";
import Hero from "@/components/sections/Hero";
import Work from "@/components/sections/Work";
import Process from "@/components/sections/Process";
import About from "@/components/sections/About";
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
        <Work />
        <Process />
        <About />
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
