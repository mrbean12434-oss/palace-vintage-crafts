import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Hero } from "../components/site/Hero";
import { EditorialMarquee } from "../components/site/EditorialMarkquee";
import { NewArrivals } from "../components/site/NewArrival";
import { DailyEdit } from "../components/site/DailyEdits";
import { CollectionsBento } from "../components/site/CollectionsBento";
import { Categories } from "../components/site/Categories";
import { TopDeals } from "../components/site/TopDeals";
import { Protection } from "../components/site/Protection";
import { Journal } from "../components/site/Journal";
import { About } from "../components/site/About";
import { Newsletter } from "../components/site/NewSletter";
import { scroll } from "../context/Shop";
import { useSeo } from "../hooks/useSeo";

const HOME_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Palace Vintage Crafts",
  url: process.env.REACT_APP_SITE_URL + "/",
  description: "Vintage and antique furniture, old doors, lighting, jewelry, art and decor.",
};

export default function Home() {
  const { hash } = useLocation();
  useSeo({ jsonLd: HOME_LD });

  // Arriving with /#section: go to that section, and again once the catalog sections above it have loaded.
  useEffect(() => {
    if (!hash) return;
    const go = () => {
      const el = document.querySelector(hash);
      if (el) scroll.lenis ? scroll.lenis.scrollTo(el, { offset: -110 }) : el.scrollIntoView();
    };
    const timers = [200, 1600].map((ms) => setTimeout(go, ms));
    return () => timers.forEach(clearTimeout);
  }, [hash]);

  return (
    <>
      <Hero />
      <EditorialMarquee />
      <NewArrivals />
      <DailyEdit />
      <CollectionsBento />
      <Categories />
      <TopDeals />
      <Protection />
      <Journal />
      <About />
      <Newsletter />
    </>
  );
}
