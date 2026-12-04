import Hero from "./Components/Hero/hero";
import Collections from "./Components/Collections/Collections";
import Featured from "./Components/Featured/Featured";
import Context from "./Components/Context/Context";
import BottleBanner from "./Components/BottleBanner/BottleBanner";
import BrandStatement from "./Components/BrandStatement/BrandStatement";
import CTA from "./Components/CTA/CTA";

export default function Home() {
  return (
    <main>
      <Hero />
      <Collections />
      <Featured />
      <Context />
      <BottleBanner />
      <BrandStatement />
      <CTA />
    </main>
  );
}