import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { Profile } from "@/components/sections/profile";
import { Statistics } from "@/components/sections/statistics";
import { VillageMap } from "@/components/sections/village-map";
import { Potentials } from "@/components/sections/potentials";
import { Gallery } from "@/components/sections/gallery";
import { LetterService } from "@/components/sections/letter-service";
import { Contact } from "@/components/sections/contact";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Profile />
        <Statistics />
        <VillageMap />
        <Potentials />
        <Gallery />
        <LetterService />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
