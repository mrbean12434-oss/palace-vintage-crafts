import axios from "axios";
import { Link, useSearchParams } from "react-router-dom";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import { MaskLines, Reveal } from "../components/site/Motion";
import { ProductCard } from "../components/site/ProductCard";
import { API, fetchProducts } from "../lib/api";
import { useSeo } from "../hooks/useSeo";

const PAGE = 12;

const heading = ({ q, category, sale }) => {
  if (q) return { eyebrow: "Search results", title: `“${q}”`, seo: `Search: ${q}` };
  if (category) return { eyebrow: sale ? "On sale" : "The catalog", title: category, seo: `Vintage & Antique ${category}` };
  if (sale) return { eyebrow: "Reduced pieces", title: "The Sale", seo: "Vintage & Antique Sale" };
  return { eyebrow: "The catalog", title: "Every Piece", seo: "Shop Vintage & Antique Furniture, Old Doors and Decor" };
};

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const filters = { q: params.get("q") || "", category: params.get("category") || "", sale: params.get("sale") === "1" };
  const head = heading(filters);
  useSeo({
    title: head.seo,
    description: filters.category
      ? `Browse vintage and antique ${filters.category.toLowerCase()} at Palace Vintage Crafts. Open any piece for photos and details, and make an offer.`
      : undefined,
    noindex: !!filters.q,
    path: filters.category ? `/shop?category=${encodeURIComponent(filters.category)}` : "/shop",
  });

  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: async () => (await axios.get(`${API}/categories`)).data, staleTime: Infinity });
  const { data, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ["products", "shop", filters],
    queryFn: ({ pageParam }) => fetchProducts({ ...filters, limit: PAGE, skip: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (last, pages) => {
      const loaded = pages.reduce((n, p) => n + p.items.length, 0);
      return loaded < last.total ? loaded : undefined;
    },
  });
  const items = data?.pages.flatMap((p) => p.items) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { preventScrollReset: true });
  };

  return (
    <section data-testid="shop-page" className="max-w-[1440px] mx-auto px-5 md:px-10 pt-14 md:pt-20 pb-24 md:pb-36 min-h-[70vh]">
      <p className="eyebrow mb-4">{head.eyebrow}</p>
      <h1 data-testid="shop-title" className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.02]">
        <MaskLines key={head.title} lines={[head.title]} />
      </h1>
      <div className="mt-10 flex flex-wrap items-center gap-2">
        <button data-testid="shop-filter-all" onClick={() => set("category", "")} className={`pill ${!filters.category ? "pill-active" : ""}`}>All</button>
        {categories.map((c) => (
          <button key={c} data-testid={`shop-filter-${c.toLowerCase().replace(/[^a-z]+/g, "-")}`} onClick={() => set("category", c)} className={`pill ${filters.category === c ? "pill-active" : ""}`}>{c}</button>
        ))}
        <button data-testid="shop-filter-sale" aria-pressed={filters.sale} onClick={() => set("sale", filters.sale ? "" : "1")} className={`pill !border-[#8C2220]/40 ${filters.sale ? "!bg-[#8C2220] !text-white !border-[#8C2220]" : "text-[#8C2220]"}`}>Sale</button>
        {filters.q && (
          <button data-testid="shop-clear-search" onClick={() => set("q", "")} className="pill flex items-center gap-2">Search: {filters.q} <X className="w-3.5 h-3.5" /></button>
        )}
      </div>
      <p data-testid="shop-count" className="mt-6 text-sm text-stone-500" aria-live="polite">
        {isLoading ? "Loading pieces…" : isError ? "" : `${total} ${total === 1 ? "piece" : "pieces"}`}
      </p>

      {isError && <p data-testid="shop-error" className="mt-10 text-stone-700">The catalog could not be loaded. Refresh the page to try again.</p>}
      {!isLoading && !isError && items.length === 0 && (
        <div data-testid="shop-empty" className="mt-16 max-w-md">
          <p className="font-serif text-2xl">Nothing here yet.</p>
          <p className="mt-3 text-stone-600">No pieces match these filters. Clear them to see the whole catalog.</p>
          <Link to="/shop" data-testid="shop-reset-link" className="mt-6 inline-block link-underline text-xs uppercase tracking-[0.2em]">See every piece</Link>
        </div>
      )}

      <div className="mt-10 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-8 md:gap-y-16">
        {items.map((p, i) => (
          <Reveal key={p.id} delay={(i % PAGE) * 0.04}><ProductCard p={p} /></Reveal>
        ))}
      </div>

      {hasNextPage && (
        <div className="mt-16 text-center">
          <button data-testid="shop-load-more" onClick={() => fetchNextPage()} disabled={isFetchingNextPage} className="pill !px-8 !py-3.5 text-xs uppercase tracking-[0.2em] hover:bg-[#141413] hover:text-[#F5F2EB] disabled:opacity-50">
            {isFetchingNextPage ? "Loading…" : `Show more (${total - items.length} left)`}
          </button>
        </div>
      )}
    </section>
  );
}
