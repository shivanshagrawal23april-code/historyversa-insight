import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { TrustStrip } from "@/components/landing/TrustStrip";
import { ProductPreview } from "@/components/landing/ProductPreview";
import { Features } from "@/components/landing/Features";
import { UseCases } from "@/components/landing/UseCases";
import { CTASection } from "@/components/landing/CTASection";
import { Footer } from "@/components/landing/Footer";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  return (
    <div id="platform" className="relative min-h-screen bg-black text-cream overflow-x-hidden">
      <Navbar />
      <main>
        <Hero />
        <TrustStrip />
        <ProductPreview />
        <Features />
        <UseCases />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
