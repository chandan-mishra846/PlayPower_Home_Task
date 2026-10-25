import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon, Logo } from "./Icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const fallbackAssets = { searchHouse: "/media/images/ui/searchbar-house.png" };

export function SiteHeader({ assets = fallbackAssets }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [panel, setPanel] = useState(null);
  const rootRef = useRef(null);

  useEffect(() => {
    function onPointer(event) {
      if (!rootRef.current?.contains(event.target)) setPanel(null);
    }
    function onKey(event) {
      if (event.key === "Escape") setPanel(null);
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  function open(path) {
    setPanel(null);
    navigate(path);
  }

  async function signOut() {
    setPanel(null);
    await logout();
    navigate("/");
  }

  return (
    <header className="site-header" ref={rootRef}>
      <Logo />
      <div className={`search-pill ${panel === "search" ? "open" : ""}`}>
        <img src={assets.searchHouse} alt="" />
        <button type="button" className={panel === "search" ? "on" : ""} onClick={() => setPanel(panel === "search" ? null : "search")}>Anywhere</button>
        <button type="button" onClick={() => setPanel("search")}>Anytime</button>
        <button type="button" onClick={() => setPanel("search")}>Add guests</button>
        <button type="button" className="search-go" aria-label="Search" onClick={() => setPanel("search")}>
          <Icon name="search" size={14} />
        </button>
        {panel === "search" && (
          <div className="search-panel" role="dialog" aria-label="Search stays">
            <label>Where<input defaultValue="Candolim, Goa" /></label>
            <label>When<input defaultValue="18 Oct – 23 Oct" /></label>
            <label>Who<input defaultValue="2 guests" /></label>
          </div>
        )}
      </div>
      <div className="header-actions">
        <a className="host-link" href="#host">Become a host</a>
        <button type="button" className="round-btn" aria-label="Choose a language and currency" aria-expanded={panel === "globe"} onClick={() => setPanel(panel === "globe" ? null : "globe")}>
          <Icon name="globe" size={16} />
        </button>
        <button type="button" className="round-btn menu-btn" aria-label="Main navigation menu" aria-expanded={panel === "menu"} onClick={() => setPanel(panel === "menu" ? null : "menu")}>
          <Icon name="menu" size={16} />
        </button>
        {panel === "globe" && (
          <div className="header-menu" role="menu">
            <p>Language and currency</p>
            <button type="button" role="menuitemradio" aria-checked="true">English (IN)</button>
            <button type="button" role="menuitemradio" aria-checked="true">₹ INR</button>
          </div>
        )}
        {panel === "menu" && (
          <div className="header-menu" role="menu">
            <button type="button" role="menuitem" onClick={() => open(user ? "/profile" : "/login?next=/profile")}>Profile</button>
            <button type="button" role="menuitem" onClick={() => open(user ? "/reservations" : "/login?next=/reservations")}>Current reservations</button>
            <button type="button" role="menuitem" onClick={() => open(user ? "/reservations/history" : "/login?next=/reservations/history")}>Booking history</button>
            <button type="button" role="menuitem" onClick={() => open("/help")}>Help Centre</button>
            {user ? (
              <button type="button" role="menuitem" onClick={signOut}>Log out</button>
            ) : (
              <>
                <button type="button" role="menuitem" onClick={() => open("/login")}>Log in</button>
                <button type="button" role="menuitem" onClick={() => open("/signup")}>Sign up</button>
              </>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
