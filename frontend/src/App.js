import { BrowserRouter, Outlet, Route, Routes } from "react-router-dom";
import "@/App.css";
import { Header } from "./components/site/Header";
import { Footer } from "./components/site/Footer";
import { WhatsAppButton } from "./components/site/WhatsAppButtons";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";

const SiteLayout = () => (
  <div className="App bg-[#FAF8F5] text-[#1A1918]">
    <Header />
    <main><Outlet /></main>
    <Footer />
    <WhatsAppButton />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
