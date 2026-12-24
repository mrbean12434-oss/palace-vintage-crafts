import { Link } from "react-router-dom";
import { keepPreviousData } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "../ui/sheet";
import { useShop } from "../../context/Shop";
import { useProducts, imgUrl, money, askPrice } from "../../lib/api";

export const FavouritesDrawer = () => {
  const { favs, toggleFav, setOffer, favsOpen, setFavsOpen } = useShop();
  const ids = [...favs].sort().join(",");
  const { data, isLoading } = useProducts({ ids, limit: 60 }, { enabled: favsOpen && favs.length > 0, placeholderData: keepPreviousData });
  // Only pieces still saved and still listed.
  const items = (data?.items ?? []).filter((p) => favs.includes(p.id));
  const close = () => setFavsOpen(false);

  return (
    <Sheet open={favsOpen} onOpenChange={setFavsOpen}>
      <SheetContent data-testid="favourites-drawer" className="bg-[#FAF8F5] w-full sm:max-w-md p-0 flex flex-col border-[#141413]/10">
        <SheetHeader className="px-6 pt-8 pb-5 border-b border-[#141413]/10 text-left">
          <SheetTitle className="font-serif text-3xl font-normal">Favourites</SheetTitle>
          <SheetDescription data-testid="favourites-drawer-count" className="text-stone-600">
            {favs.length === 0 ? "Nothing saved yet" : `${favs.length} saved ${favs.length === 1 ? "piece" : "pieces"}`}
          </SheetDescription>
        </SheetHeader>
        <div data-lenis-prevent className="flex-1 overflow-y-auto px-6">
          {favs.length === 0 && (
            <div data-testid="favourites-empty" className="py-16">
              <p className="text-stone-600 leading-relaxed">Tap the heart on any piece to keep it here while you decide.</p>
              <Link to="/shop" onClick={close} data-testid="favourites-browse-link" className="mt-6 inline-block link-underline text-xs uppercase tracking-[0.2em]">Browse the catalog</Link>
            </div>
          )}
          {favs.length > 0 && isLoading && <p className="py-10 text-sm text-stone-500">Loading your pieces…</p>}
          {favs.length > 0 && data && items.length === 0 && <p data-testid="favourites-gone" className="py-10 text-sm text-stone-600">Your saved pieces are no longer listed.</p>}
          <ul>
            {items.map((p) => (
              <li key={p.id} data-testid={`favourite-item-${p.id}`} className="flex gap-4 py-5 border-b border-[#141413]/10">
                <Link to={`/piece/${p.slug}`} onClick={close} className="shrink-0">
                  <img src={imgUrl(p.images[0])} alt={p.title} className="w-20 h-24 object-cover bg-[#EFEBE3]" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to={`/piece/${p.slug}`} onClick={close} className="block text-sm leading-snug line-clamp-2 hover:text-[#8C6F38] transition-colors duration-300">{p.title}</Link>
                  <p className="font-serif text-lg mt-1">{money(askPrice(p))}</p>
                  {p.sold
                    ? <p data-testid={`favourite-sold-${p.id}`} className="mt-2 text-[11px] uppercase tracking-[0.2em] text-stone-500">Sold</p>
                    : <button data-testid={`favourite-offer-${p.id}`} onClick={() => { close(); setOffer(p); }} className="mt-2 link-underline text-[11px] uppercase tracking-[0.2em]">Make an Offer</button>}
                </div>
                <button data-testid={`favourite-remove-${p.id}`} onClick={() => toggleFav(p)} aria-label={`Remove ${p.title}`} className="self-start p-2 -mr-2 text-stone-500 hover:text-[#8C2220] transition-colors duration-300">
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
};
