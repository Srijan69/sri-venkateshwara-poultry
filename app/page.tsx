// app/page.tsx
// ---------------------------------------------------------------------------
// The single page. Sri Venkateshwara Poultry Farm is a one-pager, so this file
// simply stitches the five sections together in scroll order beneath the fixed
// header:
//
//   Hero → Freshness → Configurator → Booking → Footer
//
// It stays a server component: every interactive/3D part lives inside the
// section components (each marked "use client" and lazy-loading its own WebGL),
// so nothing heavy is pulled into the initial server render here. Smooth
// scrolling and reduced-motion handling are provided globally by the
// SmoothScroll + MotionConfig providers wired up in app/layout.tsx.
// ---------------------------------------------------------------------------

import Header from "@/components/layout/Header";
import Hero from "@/components/sections/Hero";
import Freshness from "@/components/sections/Freshness";
import Configurator from "@/components/sections/Configurator";
import Booking from "@/components/sections/Booking";
import Footer from "@/components/sections/Footer";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Freshness />
        <Configurator />
        <Booking />
      </main>
      <Footer />
    </>
  );
}
