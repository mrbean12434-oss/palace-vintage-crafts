import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useShop } from "../../context/Shop";
import { imgUrl, money, percentOff } from "../../lib/api";

export const Price = ({ p, className = "" }) =>
  p.sale_price ? (
    <span className={`flex items-baseline gap-3 ${className}`}>
      <span className="text-[#8C2220]">{money(p.sale_price)}</span>
      <span className="text-sm font-sans text-stone-500 line-through">{money(p.price)}</span>
    </span>
  ) : (
    <span className={className}>{money(p.price)}</span>
  );

export const ProductCard = ({ p }) => {
  const { favs, toggleFav, setOffer } = useShop();
  const fav = favs.includes(p.id);
  return (
    <motion.article whileHover={{ y: -6 }} transition={{ duration: 0.35 }} data-testid={`product-card-${p.id}`} className="group w-full">
      <div className="relative aspect-[4/5] overflow-hidden bg-[#EFEBE3]">
        <Link to={`/piece/${p.slug}`} data-testid={`product-link-${p.id}`} aria-label={p.title} className="block w-full h-full">
          <img src={imgUrl(p.images[0])} alt={p.title} loading="lazy" className={`w-full h-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06] ${p.sold ? "grayscale-[0.6] opacity-80" : ""}`} />
        </Link>
        {p.sold && <span data-testid={`sold-badge-${p.id}`} className="absolute top-4 left-4 bg-[#141413] text-[#F5F2EB] text-[11px] tracking-[0.18em] uppercase px-3 py-1.5 pointer-events-none">Sold</span>}
        {p.sale_price && !p.sold && <span className="absolute top-4 left-4 bg-[#8C2220] text-white text-[11px] tracking-[0.18em] uppercase px-3 py-1.5 pointer-events-none">{percentOff(p)}% Off</span>}
        <button
          data-testid={`favorite-btn-${p.id}`}
          onClick={() => toggleFav(p)}
          aria-label={fav ? "Remove from favourites" : "Save to favourites"}
          aria-pressed={fav}
          className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#FAF8F5]/90 backdrop-blur grid place-items-center transition-transform duration-300 hover:scale-110 active:scale-90"
        >
          <Heart className={`w-4 h-4 transition-colors duration-300 ${fav ? "fill-[#8C2220] text-[#8C2220]" : ""}`} />
        </button>
        {!p.sold && <button
          data-testid={`offer-btn-${p.id}`}
          onClick={() => setOffer(p)}
          className="absolute left-4 right-4 bottom-4 py-3 bg-[#141413] text-[#F5F2EB] text-xs uppercase tracking-[0.2em] translate-y-0 opacity-100 md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100 transition-[opacity,transform] duration-500"
        >
          Make an Offer
        </button>}
      </div>
      <Link to={`/piece/${p.slug}`} className="block pt-5">
        <p className="text-[11px] uppercase tracking-[0.2em] text-stone-500">{[p.category, p.origin].filter(Boolean).join(" · ")}</p>
        <h3 className="mt-2 text-[15px] leading-snug text-[#1A1918] line-clamp-2">{p.title}</h3>
        <p className="mt-2 font-serif text-lg" data-testid={`product-price-${p.id}`}><Price p={p} /></p>
      </Link>
    </motion.article>
  );
};
