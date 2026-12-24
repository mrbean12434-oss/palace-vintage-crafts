import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SectionHead, Reveal } from "./Motion";
import { useShop } from "../../context/Shop";
import { useProducts, imgUrl, money, percentOff } from "../../lib/api";

const fmt = (s) => {
  const days = Math.floor(s / 86400);
  const clock = [Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, "0")).join(":");
  return days ? `${days}d ${clock}` : clock;
};
const secondsUntil = (iso) => Math.max(0, Math.floor((new Date(iso) - Date.now()) / 1000));

// Counts down to the real end of the sale set by the owner.
export const Countdown = ({ endsAt }) => {
  const [left, setLeft] = useState(() => secondsUntil(endsAt));
  useEffect(() => {
    const t = setInterval(() => setLeft(secondsUntil(endsAt)), 1000);
    return () => clearInterval(t);
  }, [endsAt]);
  return <span className="font-mono tabular-nums">{fmt(left)}</span>;
};

export const TopDeals = () => {
  const { setOffer } = useShop();
  const { data } = useProducts({ sale: true, limit: 3 });
  const deals = data?.items ?? [];
  if (deals.length === 0) return null;

  return (
    <section id="deals" data-testid="todays-top-deals" className="py-24 md:py-36">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <SectionHead
          eyebrow="Reduced pieces"
          title="Today's Top Deals"
          testid="deals-title"
          action={<Link to="/shop?sale=1" data-testid="deals-view-all" className="link-underline text-xs uppercase tracking-[0.2em]">All sale pieces</Link>}
        />
        <div className="grid md:grid-cols-3 gap-10 md:gap-8">
          {deals.map((d, i) => (
            <Reveal key={d.id} delay={i * 0.1}>
              <article data-testid={`deal-card-${d.id}`} className="group">
                <Link to={`/piece/${d.slug}`} className="block relative aspect-square overflow-hidden bg-[#EFEBE3]">
                  <img src={imgUrl(d.images[0])} alt={d.title} loading="lazy" className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
                  <span className="absolute top-4 left-4 bg-[#8C2220] text-white text-[11px] tracking-[0.18em] uppercase px-3 py-1.5">{percentOff(d)}% Off</span>
                  {d.sale_ends_at && <span data-testid={`deal-timer-${d.id}`} className="absolute bottom-4 left-4 bg-[#FAF8F5]/90 backdrop-blur text-xs px-3 py-1.5">Ends in <Countdown endsAt={d.sale_ends_at} /></span>}
                </Link>
                <h3 className="mt-5 text-[15px] leading-snug"><Link to={`/piece/${d.slug}`}>{d.title}</Link></h3>
                <div className="mt-2 flex items-baseline gap-3">
                  <span className="font-serif text-xl text-[#8C2220]">{money(d.sale_price)}</span>
                  <span className="text-sm text-stone-500 line-through">{money(d.price)}</span>
                </div>
                <button data-testid={`deal-offer-${d.id}`} onClick={() => setOffer(d)} className="mt-4 link-underline text-xs uppercase tracking-[0.2em]">Make an Offer</button>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
};
