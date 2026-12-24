import { createContext, useContext, useEffect, useState } from "react";
import { toast } from "sonner";

// The smooth-scroll instance, so overlays can pause it and pages can jump to the top.
export const scroll = { lenis: null };

const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

export const ShopProvider = ({ children }) => {
  const [favs, setFavs] = useState(() => JSON.parse(localStorage.getItem("pvc-favs") || "[]"));
  const [offer, setOffer] = useState(null);
  const [favsOpen, setFavsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("pvc-favs", JSON.stringify(favs));
  }, [favs]);

  useEffect(() => {
    if (offer || favsOpen) scroll.lenis?.stop();
    else scroll.lenis?.start();
  }, [offer, favsOpen]);

  const toggleFav = (p) => {
    const has = favs.includes(p.id);
    setFavs(has ? favs.filter((f) => f !== p.id) : [...favs, p.id]);
    toast(has ? "Removed from favourites" : "Saved to favourites", { description: p.title });
  };

  return (
    <ShopContext.Provider value={{ favs, toggleFav, offer, setOffer, favsOpen, setFavsOpen }}>
      {children}
    </ShopContext.Provider>
  );
};
