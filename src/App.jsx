import React, { useEffect, useState } from "react";
import { useStore } from "./context/StoreContext.jsx";
import { linkFor, navigate, useRoute } from "./utils/router.js";
import { saveToHistory } from "./utils/historyState.js";
import Header from "./components/Header.jsx";
import HeroSlider from "./components/HeroSlider.jsx";
import ProductSection from "./components/ProductSection.jsx";
import { About, Benefits, BrandsSection, Testimonials } from "./components/HomeSections.jsx";
import Footer from "./components/Footer.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import AuthModal from "./components/AuthModal.jsx";
import NotifyModal from "./components/NotifyModal.jsx";
import PrescriptionPrompt from "./components/PrescriptionPrompt.jsx";
import PrescriptionPanel from "./components/PrescriptionPanel.jsx";
import CategoryPage from "./pages/CategoryPage.jsx";
import LabTestsPage from "./pages/LabTestsPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";

const DEFAULT_FILTER = { type: "category", value: "healthcare" };

const scrollToShop = () =>
  document.getElementById("shop")?.scrollIntoView({ behavior: "smooth", block: "start" });

// The website. The header and footer are always there; in between
// it shows EITHER the home page OR a category / brand / offers page,
// depending on the address (see utils/router.js).
export default function App() {
  const { toast, hideToast } = useStore();
  const route = useRoute();
  const [searchQuery, setSearchQuery] = useState("");
  const [homeFilter, setHomeFilter] = useState(DEFAULT_FILTER);

  // Remember how far each page is scrolled (saved in that page's
  // history "notebook" — see utils/historyState.js), so Back returns there.
  useEffect(() => {
    window.history.scrollRestoration = "manual"; // we do it ourselves
    let waiting = false;
    const onScroll = () => {
      if (waiting) return;
      waiting = true;
      setTimeout(() => {
        saveToHistory("scroll", window.scrollY);
        waiting = false;
      }, 150);
    };
    // also save the exact position at the moment any link/button is clicked
    const onClickSave = () => saveToHistory("scroll", window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClickSave, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClickSave, true);
    };
  }, []);

  // Every time the page changes:
  //   • coming BACK to a page → return to where you were scrolled
  //   • a home section link (e.g. "About Us") → scroll to it
  //   • a new page → start at the top
  useEffect(() => {
    const savedScroll = window.history.state?.scroll;
    if (typeof savedScroll === "number") {
      // the page may need a moment to draw its products before it is tall enough
      const restore = (triesLeft) => {
        window.scrollTo({ top: savedScroll, behavior: "instant" }); // jump straight there
        if (Math.abs(window.scrollY - savedScroll) > 2 && triesLeft > 0) {
          setTimeout(() => restore(triesLeft - 1), 60);
        }
      };
      requestAnimationFrame(() => restore(10));
    } else if (route.section) {
      setTimeout(() => document.getElementById(route.section)?.scrollIntoView({ behavior: "smooth" }), 50);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [route.page, route.id, route.section]);

  // Banner "Shop now" and brand cards open their own page
  const show = (filter) => navigate(linkFor(filter));

  // Search: while typing, the predictions list shows under the box
  // (and on the home page the results update live). Pressing Enter or
  // picking a prediction ("jump") goes to the results.
  const search = (text, jump) => {
    setSearchQuery(text);
    setHomeFilter(text.trim() ? { type: "search", value: text.trim() } : DEFAULT_FILTER);
    if (!jump) return;
    if (route.page !== "home") {
      navigate("#/");
      setTimeout(scrollToShop, 80);
    } else {
      scrollToShop();
    }
  };

  return (
    <div id="top" className="medilazar-page">
      <Header route={route} searchQuery={searchQuery} onSearch={search} />

      <main>
        {route.page === "home" ? (
          <>
            <HeroSlider onShow={show} />
            <Benefits />
            {/* Medicine row — hidden while searching, so results come first */}
            {homeFilter.type !== "search" && (
              // Rule 5 — less to think about: the 20 best-sellers, not all medicines
              <ProductSection sectionId="medicine" filter={{ type: "best-sellers", value: "medicine" }} />
            )}
            <ProductSection
              sectionId="shop"
              filter={homeFilter}
              onSearch={search}
              onReset={() => {
                setSearchQuery("");
                setHomeFilter(DEFAULT_FILTER);
              }}
            />
            <BrandsSection onShow={show} />
            <Testimonials />
            <About />
          </>
        ) : route.page === "product" ? (
          <ProductPage key={route.id} route={route} />
        ) : route.page === "category" && route.id === "lab-tests" ? (
          // Lab Tests = members-only "upload your results" page
          <LabTestsPage />
        ) : (
          // "key" = a fresh page (filters reset) for each category
          <CategoryPage key={`${route.page}-${route.id}`} route={route} />
        )}
      </main>

      <Footer />

      <CartDrawer />
      <AuthModal />
      <NotifyModal />
      <PrescriptionPrompt />
      <PrescriptionPanel />
      {toast && (
        <div className="floating-toast" role="status">
          <span>{toast.message}</span>
          {toast.action && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.action.onClick();
                hideToast();
              }}
            >
              {toast.action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
