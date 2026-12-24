import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { SectionHead, Reveal } from "./Motion";
import { ProductCard } from "./ProductCard";
import { useProducts } from "../../lib/api";

export const NewArrivals = () => {
  const [filter, setFilter] = useState("All");
  const track = useRef(null);
  const { data } = useProducts({ limit: 12 });
  const items = data?.items ?? [];
  const filters = ["All", ...new Set(items.map((p) => p.category))];
  const list = filter === "All" ? items : items.filter((p) => p.category === filter);
  const scroll = (d) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: "smooth" });

  if (data && items.length === 0) return null;

  return (
    <section id="new" data-testid="new-arrivals-carousel" className="py-24 md:py-36">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <SectionHead
          eyebrow="Fresh to the catalog"
          title="See What's New"
          testid="new-arrivals-title"
          action={
            <div className="flex items-center gap-3">
              <Link to="/shop" data-testid="new-arrivals-view-all" className="link-underline text-xs uppercase tracking-[0.2em] mr-3">View all</Link>
              <button data-testid="carousel-prev" onClick={() => scroll(-1)} className="icon-btn" aria-label="Previous"><ArrowLeft className="w-4 h-4" /></button>
              <button data-testid="carousel-next" onClick={() => scroll(1)} className="icon-btn" aria-label="Next"><ArrowRight className="w-4 h-4" /></button>
            </div>
          }
        />
        <Reveal className="flex flex-wrap gap-2 mb-10">
          {filters.map((f) => (
            <button key={f} data-testid={`filter-${f.toLowerCase().replace(/[^a-z]+/g, "-")}`} onClick={() => setFilter(f)} className={`pill ${filter === f ? "pill-active" : ""}`}>{f}</button>
          ))}
        </Reveal>
      </div>
      <div ref={track} data-lenis-prevent-wheel className="no-scrollbar overflow-x-auto snap-x snap-mandatory min-h-[420px]">
        <div className="flex gap-6 md:gap-8 px-5 md:px-10 w-max">
          {list.map((p) => (
            <div key={p.id} className="snap-start w-[78vw] sm:w-[340px] lg:w-[360px]">
              <ProductCard p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
