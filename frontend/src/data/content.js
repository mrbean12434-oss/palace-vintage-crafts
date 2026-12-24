const U = (id) => `https://images.unsplash.com/${id}?crop=entropy&cs=srgb&fm=jpg&q=85&w=1400`;
const P = (id, ext = "jpeg") => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=1400`;

export const IMG = {
  hero: U("photo-1758380742318-4074cce52ec4"),
  heroAccent: U("photo-1582901109033-8aad6fed8168"),
  daily: P("8792986"),
  sconce: U("photo-1775346098886-72ab6697b331"),
  ring: U("photo-1611955167811-4711904bb9f8"),
  console: U("photo-1460776960860-7adc30a4e69d"),
  pearl: P("36536669", "png"),
  bust: P("31701466"),
  baroque: P("15388023"),
  jewels: U("photo-1631832721838-44118cd1fad8"),
  alpine: U("photo-1668199780065-ac281a40435b"),
  gifts: P("36536678", "png"),
  furniture: P("21612522"),
  decor: P("15388022"),
  watches: U("photo-1725918319277-bde4167ffb22"),
  art: U("photo-1602669277449-5a7484aa0619"),
  doors: P("14547589"),
  fashion: U("photo-1607869549913-c73078fde439"),
};

const shop = (category) => `/shop?category=${encodeURIComponent(category)}`;

export const NAV = [
  { label: "Furniture", to: shop("Furniture") },
  { label: "Doors", to: shop("Doors & Architectural") },
  { label: "Lighting", to: shop("Lighting") },
  { label: "Decor", to: shop("Decor & Objects") },
  { label: "Jewelry & Watches", to: shop("Jewelry & Watches") },
  { label: "Fine Art", to: shop("Fine Art") },
  { label: "Fashion", to: shop("Fashion") },
  { label: "Sale", to: "/shop?sale=1" },
];

export const MARQUEE = [
  "Provenance Documented",
  "Inspected by Specialists",
  "White-Glove Crating",
  "18th — 20th Century Ateliers",
  "Private Sourcing Concierge",
  "Insured Global Delivery",
];

export const COLLECTIONS = [
  { id: "c1", tag: "The Year-End Sale", title: "Curators' Reserve", subtitle: "Selected antiquities and masters, now reduced.", cta: "Shop Now", image: IMG.baroque, cls: "md:col-span-7 md:row-span-2" },
  { id: "c2", tag: "Trending Now", title: "Spectacular Jewelry", subtitle: "Deco, Victorian & Edwardian signed pieces.", cta: "Shop Now", image: IMG.jewels, cls: "md:col-span-5" },
  { id: "c3", tag: "Trending Now", title: "Alpine Style", subtitle: "Shearling, carved oak & chalet modernism.", cta: "Shop Now", image: IMG.alpine, cls: "md:col-span-5" },
  { id: "c4", tag: "The Gift Collection", title: "Last Chance for Holiday Gifts", subtitle: "Small bronzes, vintage silver & rare folios.", cta: "Shop Now", image: IMG.gifts, cls: "md:col-span-12" },
];

export const CATEGORIES = [
  { name: "Furniture", image: IMG.furniture },
  { name: "Doors & Architectural", image: IMG.doors },
  { name: "Lighting", image: IMG.sconce },
  { name: "Decor & Objects", image: IMG.decor },
  { name: "Jewelry & Watches", image: IMG.watches },
  { name: "Fine Art", image: IMG.art },
  { name: "Fashion", image: IMG.fashion },
];

export const PROTECTION = [
  { title: "Authenticity Guaranteed", text: "If a piece isn't as described, we'll make it right." },
  { title: "Money Back Guarantee", text: "Protection on eligible purchases, start to finish." },
  { title: "Price Matching", text: "Found it for less elsewhere? Tell our concierge." },
  { title: "Sellers We Know & Trust", text: "Every dealer is vetted before they list." },
  { title: "24-Hour Cancellation", text: "Changed your mind? Cancel within a day." },
  { title: "Protected Global Delivery", text: "Crated, insured and tracked to your door." },
];

export const JOURNAL = [
  { id: "j1", kicker: "Collecting Guide", title: "How to read the hallmarks on Art Deco platinum", image: IMG.ring },
  { id: "j2", kicker: "Design History", title: "The quiet radicals of Italian mid-century furniture", image: IMG.console },
  { id: "j3", kicker: "At Home With", title: "A Parisian salon layered over three centuries", image: IMG.hero },
];

// Confirmed by the owner.
export const CONTACT = {
  address: "Junavo Ki Dhani, Basni Phase 1",
  phone: "9460467734",
  phoneHref: "tel:+919460467734",
  email: "palacevintagecrafts@gmail.com",
  whatsapp: "919460467734",
  // Map search for the address; the city is assumed from "Basni Phase 1".
  mapQuery: "Junavo Ki Dhani, Basni Phase 1, Jodhpur, Rajasthan",
};
