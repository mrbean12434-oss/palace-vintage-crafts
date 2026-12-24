import { useEffect } from "react";
import { BrowserRouter, Outlet, Route, Routes, useLocation } from "react-router-dom";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import "@/App.css";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import { Toaster } from "./components/ui/sonner";
import { Header } from "./components/site/Header";
import { Footer } from "./components/site/Footer";
import { OfferDialog } from "./components/site/OfferDialog";
import { FavouritesDrawer } from "./components/site/FavouritesDrawer";
import { WhatsAppButton } from "./components/site/WhatsAppButtons";
import { ShopProvider, scroll } from "./context/Shop";
import Home from "./pages/Home";
import Shop from "./pages/Shop";
import Piece from "./pages/Piece";
import Admin, { SignInPage, SignUpPage } from "./pages/Admin";
import NotFound from "./pages/NotFound";

const SmoothScroll = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), anchors: true });
    scroll.lenis = lenis;
    let id;
    const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
    id = requestAnimationFrame(raf);
    return () => { cancelAnimationFrame(id); lenis.destroy(); scroll.lenis = null; };
  }, []);

  // A new page starts at the top.
  useEffect(() => {
    if (scroll.lenis) scroll.lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

const SiteLayout = () => (
  <div className="App bg-[#FAF8F5] text-[#1A1918]">
    <Header />
    <main><Outlet /></main>
    <Footer />
    <OfferDialog />
    <FavouritesDrawer />
    <WhatsAppButton />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <ClerkAuthProvider>
        <ShopProvider>
          <SmoothScroll />
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/piece/:slug" element={<Piece />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/sign-in/*" element={<SignInPage />} />
              <Route path="/sign-up/*" element={<SignUpPage />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          <Toaster position="bottom-right" />
        </ShopProvider>
      </ClerkAuthProvider>
    </BrowserRouter>
  );
}

export default App;
