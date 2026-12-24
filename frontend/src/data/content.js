const U = (id) => `https://images.unsplash.com/${id}?crop=entropy&cs=srgb&fm=jpg&q=85&w=1400`;
const P = (id, ext = "jpeg") => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=1400`;

export const IMG = {
  hero: U("photo-1758380742318-4074cce52ec4"),
  heroAccent: U("photo-1582901109033-8aad6fed8168"),
  daily: P("8792986"),
  sconce: U("photo-1775346098886-72ab6697b331"),
  console: U("photo-1460776960860-7adc30a4e69d"),
  bust: P("31701466"),
  baroque: P("15388023"),
  alpine: U("photo-1668199780065-ac281a40435b"),
  gifts: P("36536678", "png"),
  furniture: P("21612522"),
  decor: P("15388022"),
  art: U("photo-1602669277449-5a7484aa0619"),
  doors: P("14547589"),
};

export const BUSINESS_PHOTOS = {
  hero: "/images/palace-wide-console.jpg",
  story: "/images/palace-carved-frame.jpg",
  carvedArch: "/images/palace-carved-arch-studio.png",
  studdedCabinet: "/images/palace-studded-cabinet.jpg",
  gildedDoor: "/images/palace-gilded-door.jpg",
  patinaConsole: "/images/palace-patina-console.jpg",
  carvedConsoles: "/images/palace-carved-consoles.jpg",
  wideConsole: "/images/palace-wide-console.jpg",
  carvedFrame: "/images/palace-carved-frame.jpg",
};

export const NAV = [
  { label: "Our story", to: "/#about" },
  { label: "What we do", to: "/#work" },
  { label: "Gallery", to: "/#gallery" },
  { label: "Contact", to: "/#contact" },
];

export const MARQUEE = [
  "Furniture Made in Jodhpur",
  "Hand-carved Details",
  "Thoughtful Finishes",
  "Craftsmanship in Every Piece",
  "Designed with Character",
  "Made with Care",
];

export const COLLECTIONS = [
  { id: "c1", tag: "Made in Jodhpur", title: "Handcrafted Furniture", subtitle: "Wooden furniture shaped by thoughtful design and skilled hands.", cta: "Our Story", image: IMG.furniture, cls: "md:col-span-7 md:row-span-2" },
  { id: "c2", tag: "Workshop Craft", title: "Carved Woodwork", subtitle: "Distinctive details bring warmth and character to every piece.", cta: "View Our Work", image: IMG.console, cls: "md:col-span-5" },
  { id: "c3", tag: "Made with Care", title: "Furniture with Character", subtitle: "Considered forms and finishes, made to feel at home.", cta: "Our Approach", image: IMG.alpine, cls: "md:col-span-5" },
  { id: "c4", tag: "Palace Vintage Crafts", title: "Craftsmanship in Every Detail", subtitle: "A closer look at the materials, carving, and finishes behind our work.", cta: "Get in Touch", image: IMG.gifts, cls: "md:col-span-12" },
];

export const CATEGORIES = [
  { name: "Wooden Furniture", image: IMG.furniture },
  { name: "Tables & Consoles", image: IMG.console },
  { name: "Cabinets & Storage", image: IMG.decor },
  { name: "Carved Woodwork", image: IMG.baroque },
  { name: "Doors & Details", image: IMG.doors },
];

export const PROTECTION = [
  { title: "Thoughtful Material Selection", text: "Materials and finishes are chosen to suit each furniture design." },
  { title: "Crafted with Care", text: "Attention to detail guides each stage of our furniture-making process." },
  { title: "Made in Jodhpur", text: "Our furniture-making work is rooted in Jodhpur, Rajasthan." },
  { title: "A Personal Conversation", text: "We are happy to talk about our work and the craft behind it." },
];

export const JOURNAL = [
  { id: "j1", kicker: "Craft Notes", title: "A closer look at hand-carved details", image: IMG.console },
  { id: "j2", kicker: "Design & Making", title: "Thoughtful forms for furniture that lasts", image: IMG.furniture },
  { id: "j3", kicker: "From the Workshop", title: "Furniture craftsmanship in Jodhpur", image: IMG.hero },
];

// Confirmed by the owner.
export const CONTACT = {
  address: "Junavo Ki Dhani, Basni Phase 1, Jodhpur, Rajasthan",
  phone: "+91 94604 67734",
  phoneHref: "tel:+919460467734",
  email: "palacevintagecrafts@gmail.com",
  whatsapp: "919460467734",
  // Map search for the address; the city is assumed from "Basni Phase 1".
  mapQuery: "Junavo Ki Dhani, Basni Phase 1, Jodhpur, Rajasthan",
};
