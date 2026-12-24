import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Heart, MessageCircle, Share2 } from "lucide-react";
import { toast } from "sonner";
import { CONTACT } from "../data/content";
import { MaskLines, Reveal, EASE } from "../components/site/Motion";
import { ProductCard } from "../components/site/ProductCard";
import { Countdown } from "../components/site/TopDeals";
import { useShop } from "../context/Shop";
import { useProduct, useProducts, imgUrl, money, percentOff } from "../lib/api";
import { useSeo } from "../hooks/useSeo";

const Gallery = ({ p }) => {
  const [at, setAt] = useState(0);
  useEffect(() => setAt(0), [p.id]);
  const src = p.images[at] ?? p.images[0];
  return (
    <div data-testid="piece-gallery">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#EFEBE3]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={src}
            data-testid="piece-main-image"
            src={imgUrl(src)}
            alt={`${p.title}, photo ${at + 1} of ${p.images.length}`}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
        {p.sold && <span data-testid="piece-sold-badge" className="absolute top-5 left-5 bg-[#141413] text-[#F5F2EB] text-[11px] tracking-[0.18em] uppercase px-3 py-1.5">Sold</span>}
        {p.sale_price && !p.sold && <span className="absolute top-5 left-5 bg-[#8C2220] text-white text-[11px] tracking-[0.18em] uppercase px-3 py-1.5">{percentOff(p)}% Off</span>}
      </div>
      {p.images.length > 1 && (
        <div className="mt-4 grid grid-cols-5 sm:grid-cols-6 gap-3">
          {p.images.map((img, i) => (
            <button key={img} data-testid={`piece-thumb-${i}`} onClick={() => setAt(i)} aria-label={`Show photo ${i + 1}`} aria-current={i === at}
              className={`aspect-square overflow-hidden bg-[#EFEBE3] ring-1 ring-offset-2 ring-offset-[#FAF8F5] transition-[opacity,box-shadow] duration-300 ${i === at ? "ring-[#141413]" : "ring-transparent opacity-60 hover:opacity-100"}`}>
              <img src={imgUrl(img)} alt="" loading="lazy" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Related = ({ p }) => {
  const { data } = useProducts({ category: p.category, limit: 5 });
  const items = (data?.items ?? []).filter((x) => x.id !== p.id).slice(0, 4);
  if (items.length === 0) return null;
  return (
    <section data-testid="piece-related" className="mt-24 md:mt-36 border-t border-[#141413]/10 pt-16">
      <div className="flex items-end justify-between gap-6 mb-10">
        <h2 className="font-serif text-3xl sm:text-4xl tracking-tight">More in {p.category}</h2>
        <Link to={`/shop?category=${encodeURIComponent(p.category)}`} data-testid="piece-related-all" className="link-underline text-xs uppercase tracking-[0.2em] shrink-0">View all</Link>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-12 md:gap-x-8">
        {items.map((x) => <ProductCard key={x.id} p={x} />)}
      </div>
    </section>
  );
};

const structured = (p) => p.is_sample ? null : {
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.title,
  category: p.category,
  ...(p.description ? { description: p.description } : {}),
  ...(p.material ? { material: p.material } : {}),
  offers: { "@type": "Offer", price: p.sale_price ?? p.price, priceCurrency: "INR", ...(p.sold ? { availability: "https://schema.org/SoldOut" } : {}) },
};

const whatsappLink = (p) => {
  const text = `Hello Palace Vintage Crafts, I am interested in "${p.title}". ${process.env.REACT_APP_SITE_URL}/piece/${p.slug}`;
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
};

// Phones open their own share sheet (WhatsApp included); elsewhere WhatsApp opens with the link ready to send.
const share = async (p) => {
  const url = window.location.origin + window.location.pathname;
  const text = `${p.title} at Palace Vintage Crafts`;
  if (navigator.share) {
    try {
      await navigator.share({ title: p.title, text, url });
    } catch (err) {
      if (err.name !== "AbortError") toast.error("Sharing did not open. Copy the page address instead.");
    }
    return;
  }
  window.open(`https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}`, "_blank", "noopener,noreferrer");
};

const Details = ({ p }) => {
  const { favs, toggleFav, setOffer } = useShop();
  const fav = favs.includes(p.id);
  useSeo({
    title: p.title,
    description: p.is_sample || !p.description ? [p.title, p.category, p.origin].filter(Boolean).join(". ") : p.description.slice(0, 160),
    jsonLd: structured(p),
  });
  const facts = [["Category", p.category], ["Size", p.dimensions], ["Material", p.material], ["Condition", p.condition], ["Origin", p.origin], ["From", p.dealer]].filter(([, v]) => v);

  return (
    <div className="lg:sticky lg:top-40">
      <p className="eyebrow mb-5">{[p.category, p.origin].filter(Boolean).join(" · ")}</p>
      <h1 data-testid="piece-title" className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.06]">
        <MaskLines lines={[p.title]} />
      </h1>
      <Reveal delay={0.15}>
        <div className="mt-8 flex items-baseline gap-4" data-testid="piece-price">
          <span className={`font-serif text-3xl ${p.sale_price ? "text-[#8C2220]" : ""}`}>{money(p.sale_price ?? p.price)}</span>
          {p.sale_price && <span className="text-stone-500 line-through">{money(p.price)}</span>}
        </div>
        {p.sold && <p data-testid="piece-sold-note" className="mt-3 text-sm text-stone-600">This piece has been sold. Message us to ask about similar pieces.</p>}
        {p.sale_price && p.sale_ends_at && !p.sold && <p data-testid="piece-sale-timer" className="mt-2 text-sm text-stone-600">Sale ends in <Countdown endsAt={p.sale_ends_at} /></p>}
        <div className="mt-8 flex gap-3">
          {p.sold
            ? <span data-testid="piece-sold-label" className="flex-1 py-4 text-center border border-[#141413]/20 text-xs uppercase tracking-[0.22em] text-stone-500">Sold</span>
            : <button data-testid="piece-offer-btn" onClick={() => setOffer(p)} className="flex-1 py-4 bg-[#141413] text-[#F5F2EB] text-xs uppercase tracking-[0.22em] hover:bg-[#8C6F38] transition-colors duration-300">Make an Offer</button>}
          <button data-testid="piece-favorite-btn" onClick={() => toggleFav(p)} aria-pressed={fav} aria-label={fav ? "Remove from favourites" : "Save to favourites"} className="w-14 grid place-items-center border border-[#141413]/20 hover:border-[#141413] transition-colors duration-300">
            <Heart className={`w-5 h-5 transition-colors duration-300 ${fav ? "fill-[#8C2220] text-[#8C2220]" : ""}`} />
          </button>
        </div>
        <a href={whatsappLink(p)} target="_blank" rel="noopener noreferrer" data-testid="piece-whatsapp-btn" className="mt-3 flex items-center justify-center gap-3 py-4 border border-[#1F7A4D] text-[#1F7A4D] text-xs uppercase tracking-[0.22em] hover:bg-[#1F7A4D] hover:text-white transition-colors duration-300">
          <MessageCircle className="w-4 h-4" /> {p.sold ? "Ask about similar pieces" : "Enquire on WhatsApp"}
        </a>
        <button data-testid="piece-share-btn" onClick={() => share(p)} className="mt-3 w-full flex items-center justify-center gap-3 py-4 border border-[#141413]/20 text-xs uppercase tracking-[0.22em] hover:border-[#141413] transition-colors duration-300">
          <Share2 className="w-4 h-4" /> Share this piece
        </button>
        {p.description && <p data-testid="piece-description" className="mt-10 text-stone-700 leading-relaxed whitespace-pre-line">{p.description}</p>}
        {p.is_sample && <p data-testid="piece-sample-note" className="mt-4 text-xs uppercase tracking-[0.18em] text-[#8C6F38]">Sample listing</p>}
        <dl className="mt-10 border-t border-[#141413]/10">
          {facts.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 py-4 border-b border-[#141413]/10">
              <dt className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{k}</dt>
              <dd className="text-sm text-right">{v}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </div>
  );
};

const Missing = () => {
  useSeo({ title: "Piece not found", noindex: true });
  return (
    <div data-testid="piece-missing" className="py-24 max-w-md">
      <h1 className="font-serif text-4xl">This piece is no longer listed.</h1>
      <p className="mt-4 text-stone-600">It may have sold or been removed from the catalog.</p>
      <Link to="/shop" data-testid="piece-missing-shop-link" className="mt-8 inline-block link-underline text-xs uppercase tracking-[0.2em]">Browse the catalog</Link>
    </div>
  );
};

export default function Piece() {
  const { slug } = useParams();
  const { data: p, isLoading, error } = useProduct(slug);
  const gone = error?.response?.status === 404;

  return (
    <div data-testid="piece-page" className="max-w-[1440px] mx-auto px-5 md:px-10 pt-10 md:pt-14 pb-24 md:pb-36 min-h-[70vh]">
      <Link to="/shop" data-testid="piece-back-link" className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-stone-600 hover:text-[#141413] transition-colors duration-300 mb-10">
        <ArrowLeft className="w-4 h-4" /> The catalog
      </Link>
      {isLoading && <div className="aspect-[4/5] max-w-xl bg-[#EFEBE3] animate-pulse" />}
      {gone && <Missing />}
      {error && !gone && <p data-testid="piece-error" className="py-24 text-stone-700">This piece could not be loaded. Refresh the page to try again.</p>}
      {p && (
        <>
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-20">
            <div className="lg:col-span-7"><Gallery p={p} /></div>
            <div className="lg:col-span-5"><Details key={p.id} p={p} /></div>
          </div>
          <Related p={p} />
        </>
      )}
    </div>
  );
}
