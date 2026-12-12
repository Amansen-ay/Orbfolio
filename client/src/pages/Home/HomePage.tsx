import { LandingNavbar } from "./ui/LandingNavbar";
import { Hero } from "./ui/Hero";
import { Features } from "./ui/Features";
import { HowItWorks } from "./ui/HowItWorks";
import { Templates } from "./ui/Templates";
import { FinalCta } from "./ui/FinalCta";
import { LandingFooter } from "./ui/LandingFooter";

export function HomePage() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FFF9F3]">
      <LandingNavbar />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Templates />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}
