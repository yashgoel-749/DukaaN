"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Clock3,
  Flower2,
  Heart,
  MapPin,
  Menu,
  Package,
  PawPrint,
  PenLine,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  Store,
  Truck,
  Wrench,
  X,
} from "lucide-react";
import {
  categories,
  shopAnchor,
  shopImage,
  shopImageSrcSet,
  shops,
  type Shop,
} from "@/lib/catalog";
import type { ListedRequest } from "@/lib/requests";
import { toggleSavedShop, useSavedShops } from "@/lib/saved-shops";
import { Dialog } from "./dialog";
import { RequestDialog } from "./request-dialog";
import { TrackingDialog } from "./tracking-dialog";

const categoryIcons = [
  Store,
  ShoppingBasket,
  Sparkles,
  PenLine,
  Wrench,
  Flower2,
  PawPrint,
];
type Panel = "location" | "tracking" | "merchant" | "help" | null;
const quickSearches = ["Milk", "Mithai", "Notebook"];

export function Storefront({ mode }: { mode: "demo" | "production" }) {
  const [query, setQuery] = useState("");
  const searchInput = useRef<HTMLInputElement>(null);
  const [category, setCategory] = useState("All shops");
  const [panel, setPanel] = useState<Panel>(null);
  const [request, setRequest] = useState<{
    shop: Shop | null;
    previous?: ListedRequest;
  } | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const savedShops = useSavedShops();
  const [mobileMenu, setMobileMenu] = useState(false);
  const [locationQuery, setLocationQuery] = useState("");
  const [locationNotice, setLocationNotice] = useState("");
  const search = query.trim().toLowerCase();
  const terms = search ? search.split(/\s+/) : [];
  const filtered = shops.flatMap((shop) => {
    if (
      (category !== "All shops" && shop.category !== category) ||
      (savedOnly && !savedShops.includes(shop.id))
    )
      return [];
    const matches = (value: string) =>
      terms.every((term) => value.toLowerCase().includes(term));
    const product = search
      ? shop.products.find((entry) => matches(entry.name))
      : undefined;
    return product || matches(`${shop.name} ${shop.category} ${shop.area}`)
      ? [{ shop, product }]
      : [];
  });

  function revealShops() {
    const heading = document.getElementById("shops-heading");
    heading?.focus({ preventScroll: true });
    document.getElementById("shops")?.scrollIntoView();
  }

  function selectLocation() {
    if (locationQuery && !/lajpat|delhi|110024/i.test(locationQuery)) {
      setLocationNotice(
        "The sample catalogue only covers Lajpat Nagar, Delhi. You can still request a different shop; real serviceability must be confirmed.",
      );
      return;
    }
    setLocationNotice("");
    setPanel(null);
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <div className="announcement">
        <span>
          <span className="status-dot" />
          {mode === "demo"
            ? "You’re exploring a demo. No real purchases or deliveries."
            : "Request-first ordering · shop availability confirmed before payment"}
        </span>
        <a href="#how-it-works">
          A little more local <ArrowUpRight size={13} />
        </a>
      </div>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="DukaanSe home">
          <span className="brand-icon">
            <Store size={23} />
          </span>
          Dukaan<span>Se</span>
          <span className="brand-period">.</span>
        </Link>
        <button
          className="location-button"
          onClick={() => {
            setLocationNotice("");
            setPanel("location");
          }}
        >
          <span className="location-icon">
            <MapPin size={18} />
          </span>
          <span>
            <small>EXPLORING SHOPS IN</small>
            <strong>
              Lajpat Nagar, Delhi <ChevronDown size={14} />
            </strong>
          </span>
        </button>
        <nav
          className={mobileMenu ? "main-nav open" : "main-nav"}
          aria-label="Main navigation"
        >
          <a href="#shops" onClick={() => setMobileMenu(false)}>
            Explore shops
          </a>
          <a href="#how-it-works" onClick={() => setMobileMenu(false)}>
            How it works
          </a>
          <button
            onClick={() => {
              setPanel("merchant");
              setMobileMenu(false);
            }}
          >
            For shopkeepers <ArrowUpRight size={14} />
          </button>
        </nav>
        <button
          className="orders-button"
          aria-label="My requests"
          onClick={() => setPanel("tracking")}
        >
          <ShoppingBag size={18} />
          <span>My requests</span>
        </button>
        <button
          className="icon-button menu-button"
          aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileMenu}
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero section-wrap">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="small-store">
                <Store size={13} />
              </span>{" "}
              YOUR NEIGHBOURHOOD. JUST A LITTLE CLOSER.
            </div>
            <h1>
              Your favourite shops.
              <br />
              Now at your{" "}
              <span className="serif-word">
                doorstep
                <svg viewBox="0 0 310 16" aria-hidden="true">
                  <path d="M3 10 Q140 -3 306 8" />
                </svg>
              </span>
              .
            </h1>
            <p>
              The kirana you trust. The sweets you love. That one shop that
              always has what you need.{" "}
              <strong>Choose your shop. We’ll help with the rest.</strong>
            </p>
            <form
              className="hero-search"
              onSubmit={(event) => {
                event.preventDefault();
                revealShops();
              }}
            >
              <Search size={21} />
              <label className="sr-only" htmlFor="hero-search">
                Search shops or essentials
              </label>
              <input
                id="hero-search"
                ref={searchInput}
                placeholder="Find a shop or everyday essential"
                maxLength={100}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button
                  type="button"
                  className="clear-search"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    searchInput.current?.focus();
                  }}
                >
                  <X size={17} />
                </button>
              )}
              <button type="submit" aria-label="Explore matching shops">
                <ArrowRight size={21} />
              </button>
            </form>
            <div
              className="quick-searches"
              aria-label="Quick searches"
              role="group"
            >
              <span>Try searching</span>
              {quickSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setCategory("All shops");
                    setSavedOnly(false);
                    setQuery(term);
                    revealShops();
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
            <div className="hero-actions">
              <a className="primary-button" href="#shops">
                Explore shops <ArrowRight size={17} />
              </a>
              <button
                className="outline-button"
                onClick={() => setRequest({ shop: null })}
              >
                Request any local shop <ArrowUpRight size={16} />
              </button>
            </div>
            <div className="hero-assurances">
              <span>
                <BadgeCheck size={17} /> Your choice of shop
              </span>
              <span>
                <ShieldCheck size={17} /> Clear fees. No surprises.
              </span>
            </div>
          </div>

          <div
            className="neighbourhood-art"
            aria-label="Illustration of neighbourhood shops, not a live map"
          >
            <div className="map-grid" />
            <div className="map-park park-one" />
            <div className="map-park park-two" />
            <div className="map-road road-one" />
            <div className="map-road road-two" />
            <div className="map-road road-three" />
            <span className="map-label label-one">YOUR NEIGHBOURHOOD</span>
            <span className="map-label label-two">CENTRAL MARKET</span>
            <span className="map-label label-three">HOME, SWEET HOME</span>
            <svg
              className="delivery-route"
              viewBox="0 0 520 410"
              aria-hidden="true"
            >
              <path d="M115 240 L215 240 Q240 240 240 215 L240 150 Q240 125 265 125 L377 125 L377 276" />
            </svg>
            <div className="map-store grocery-pin">
              <span>
                <ShoppingBasket size={26} />
              </span>
              <strong>Your kirana</strong>
            </div>
            <div className="map-store bakery-pin">
              <span>
                <Sparkles size={23} />
              </span>
              <strong>Something sweet</strong>
            </div>
            <div className="map-store stationery-pin">
              <span>
                <PenLine size={24} />
              </span>
              <strong>The little essentials</strong>
            </div>
            <div className="home-pin">
              <Heart size={22} fill="currentColor" />
              <span>You</span>
            </div>
            <div className="rider-pin">
              <Truck size={25} />
            </div>
            <div className="floating-local-card">
              <span className="local-heart">
                <Heart size={19} />
              </span>
              <div>
                <strong>Local shops. Real connections.</strong>
                <span>A familiar shop, a simpler way to order.</span>
              </div>
            </div>
            <div className="map-note">
              <span className="status-dot" /> A neighbourhood full of
              possibilities
            </div>
            <span className="illustration-label">ILLUSTRATIVE MAP</span>
          </div>
        </section>

        <div className="trust-strip">
          <div className="section-wrap trust-content">
            <span>
              <Store size={20} /> From the shop <strong>you choose</strong>
            </span>
            <span>
              <PenLine size={20} /> Send a list,{" "}
              <strong>not a hundred searches</strong>
            </span>
            <span>
              <ShieldCheck size={20} /> Approve changes{" "}
              <strong>before purchase</strong>
            </span>
          </div>
        </div>

        <section className="shops-section section-wrap" id="shops">
          <div className="section-title">
            <div>
              <div className="eyebrow">
                GOOD THINGS ARE JUST AROUND THE CORNER
              </div>
              <h2 id="shops-heading" tabIndex={-1}>
                A little local.{" "}
                <span className="serif-word">A lot to love.</span>
              </h2>
              <p>
                Explore a sample neighbourhood, or tell us the shop you have in
                mind.
              </p>
            </div>
            <span className="sample-label">
              <span className="status-dot" /> Illustrative shops & prices
            </span>
          </div>
          <div
            className="category-row"
            role="group"
            aria-label="Shop categories"
          >
            {categories.map((name, index) => {
              const Icon = categoryIcons[index] ?? Store;
              return (
                <button
                  key={name}
                  className={`category-chip ${category === name ? "active" : ""}`}
                  aria-pressed={category === name}
                  onClick={() => setCategory(name)}
                >
                  <Icon size={17} />
                  {name}
                </button>
              );
            })}
          </div>
          <div className="result-toolbar">
            <button
              className="saved-filter"
              aria-pressed={savedOnly}
              aria-label="Saved shops"
              onClick={() => {
                setSavedOnly(!savedOnly);
                setCategory("All shops");
                setQuery("");
              }}
            >
              <Heart size={15} fill={savedOnly ? "currentColor" : "none"} />{" "}
              Saved shops <span>{savedShops.length}</span>
            </button>
            <span className="result-count" role="status">
              {filtered.length} {filtered.length === 1 ? "shop" : "shops"}
              {search
                ? ` matching “${query.trim()}”`
                : savedOnly
                  ? " saved"
                  : " to explore"}
            </span>
            {(search || category !== "All shops" || savedOnly) && (
              <button
                onClick={() => {
                  setQuery("");
                  setCategory("All shops");
                  setSavedOnly(false);
                }}
              >
                Clear filters <X size={13} />
              </button>
            )}
            <span className="sort-label">
              <MapPin size={13} /> Nearest first
            </span>
          </div>
          <div className="shop-grid">
            {filtered.map(({ shop, product }) => (
              <article
                className="shop-tile"
                id={shopAnchor(shop.id)}
                key={shop.id}
              >
                <button
                  className="shop-card"
                  onClick={() => setRequest({ shop })}
                  aria-label={`Shop at ${shop.name}`}
                >
                  <div
                    className="shop-image"
                    style={{ backgroundColor: shop.accent }}
                  >
                    {/* Catalogue photographs are illustrative, not representations of actual sellers. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shopImage(shop.image)}
                      srcSet={shopImageSrcSet(shop.image)}
                      sizes="auto, (max-width: 640px) calc(50vw - 26px), (max-width: 900px) calc(50vw - 37px), (max-width: 1220px) calc((100vw - 116px) / 3), 368px"
                      alt={`${shop.category} illustration`}
                      loading="lazy"
                      decoding="async"
                      width="400"
                      height="251"
                    />
                    <span className="shop-tag">{shop.tag}</span>
                  </div>
                  <div className="shop-info">
                    <div className="shop-name-row">
                      <h3>{shop.name}</h3>
                      <span>Sample</span>
                    </div>
                    <p>
                      {shop.category} <span>·</span> {shop.area}
                    </p>
                    {product && (
                      <span className="product-match">
                        <Search size={13} /> {product.name}
                      </span>
                    )}
                    <div className="shop-card-footer">
                      <span>
                        <MapPin size={13} />
                        {shop.distance.toFixed(1)} km
                      </span>
                      <span>
                        <Clock3 size={13} />
                        {shop.estimate}
                        <small> est.</small>
                      </span>
                      <span className="request-link">
                        Make a list <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  className="save-shop"
                  aria-label={`Save ${shop.name}`}
                  aria-pressed={savedShops.includes(shop.id)}
                  onClick={() => toggleSavedShop(shop.id)}
                >
                  <Heart
                    size={19}
                    fill={
                      savedShops.includes(shop.id) ? "currentColor" : "none"
                    }
                  />
                </button>
              </article>
            ))}
          </div>
          {!filtered.length && savedOnly && !savedShops.length ? (
            <div className="empty-state">
              <Heart size={30} />
              <h3>No saved shops yet</h3>
              <p>Tap the heart on a shop to keep it handy in this browser.</p>
              <button
                className="primary-button"
                onClick={() => {
                  setSavedOnly(false);
                  setQuery("");
                  setCategory("All shops");
                }}
              >
                Explore shops <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            !filtered.length && (
              <div className="empty-state">
                <Search size={30} />
                <h3>No sample shops match your search</h3>
                <p>
                  Your preferred shop might not be listed. Send its name and
                  location instead.
                </p>
                <button
                  className="primary-button"
                  onClick={() => setRequest({ shop: null })}
                >
                  Request your shop <ArrowRight size={17} />
                </button>
              </div>
            )
          )}
          <div className="request-banner">
            <div className="request-banner-icon">
              <MapPin size={26} />
              <span>+</span>
            </div>
            <div>
              <h3>Your favourite shop isn’t here?</h3>
              <p>
                Tell us its name and location. We’ll check before
                confirming—never switch your shop without asking.
              </p>
            </div>
            <button
              className="outline-button"
              onClick={() => setRequest({ shop: null })}
            >
              Request a shop <ArrowUpRight size={16} />
            </button>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-wrap">
            <div className="section-title">
              <div>
                <div className="eyebrow">LESS RUNNING AROUND. MORE LIVING.</div>
                <h2>
                  From your shop{" "}
                  <span className="serif-word">to your doorstep.</span>
                </h2>
              </div>
              <span className="handwritten">
                Simple, just like it should be <ArrowDown size={20} />
              </span>
            </div>
            <div className="steps-grid">
              {[
                {
                  Icon: MapPin,
                  title: "Pick your shop",
                  body: "Explore a shop or share the name and location of the one you already love.",
                },
                {
                  Icon: PenLine,
                  title: "Tell us what you need",
                  body: "Make a shopping list. Add quantities and the details that matter to you.",
                },
                {
                  Icon: BadgeCheck,
                  title: "Confirm, then relax",
                  body: "Approve availability and the final price before paying. Delivery comes after confirmation.",
                },
              ].map(({ Icon, title, body }, index) => (
                <div className="step" key={title}>
                  <div className="step-icon">
                    <Icon size={26} />
                    <span>0{index + 1}</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </div>
              ))}
            </div>
            <div className="payment-note">
              <ShieldCheck size={18} />
              <span>
                <strong>Your money, your say.</strong> No online checkout until
                the shop confirms. No payments to a rider’s personal UPI.
              </span>
            </div>
          </div>
        </section>

        <section className="community-section section-wrap">
          <div>
            <span className="eyebrow">
              BUILT FOR THE PLACES THAT KNOW YOUR NAME
            </span>
            <h2>
              Not just a delivery.
              <br />
              <span className="serif-word">A stronger neighbourhood.</span>
            </h2>
            <p>
              Great local shops deserve to be a part of our online lives, too.
              We’re starting small, listening closely, and building around the
              people behind the counter.
            </p>
            <button
              className="text-button"
              onClick={() => setPanel("merchant")}
            >
              Have a shop? Let’s talk about it <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="community-card">
            <Store size={42} />
            <span className="community-kicker">THE IDEA IS SIMPLE</span>
            <blockquote>
              “Aapki pasand ki dukaan.
              <br />
              Ab aapke ghar tak.”
            </blockquote>
            <span>Your choice. Your shop. Your neighbourhood.</span>
            <div className="community-mini-icons">
              <ShoppingBasket />
              <Flower2 />
              <PenLine />
              <Wrench />
            </div>
          </div>
        </section>

        <section className="faq-section section-wrap">
          <div className="eyebrow">A FEW THINGS YOU MIGHT BE WONDERING</div>
          <h2>
            Good questions.{" "}
            <span className="serif-word">Straight answers.</span>
          </h2>
          <div className="faq-grid">
            {[
              [
                "Can I order from a shop that isn’t listed?",
                "Yes, you can submit its name and location. A request is not a confirmed order: the shop must agree to fulfil it, stock must be checked, and serviceability must be confirmed.",
              ],
              [
                "How much does it cost?",
                "You’ll see an indicative delivery and shopping fee while making your request. Goods prices are estimates until the shop confirms. Any final changes require your approval.",
              ],
              [
                "Can I pay cash on delivery?",
                "Payments and COD are not enabled in this release. The planned default is online payment after shop confirmation. Any future COD offering will have eligibility and value limits.",
              ],
              [
                "Can I request medicine or expensive jewellery?",
                "Not in this pilot. Medicines, jewellery, alcohol, tobacco, weapons, illegal goods, temperature-sensitive items, and high-value goods are outside the launch scope.",
              ],
            ].map(([question, answer]) => (
              <details key={question}>
                <summary>
                  {question}
                  <ChevronDown size={17} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="section-wrap footer-top">
          <div>
            <Link className="brand" href="/">
              <span className="brand-icon">
                <Store size={22} />
              </span>
              Dukaan<span>Se</span>
              <span className="brand-period">.</span>
            </Link>
            <p>
              Your neighbourhood, delivered.
              <br />
              Built with a little more local love.
            </p>
          </div>
          <div className="footer-links">
            <a href="#shops">Explore shops</a>
            <a href="#how-it-works">How it works</a>
            <button onClick={() => setPanel("merchant")}>
              For shopkeepers
            </button>
            <button onClick={() => setPanel("help")}>Help & safety</button>
            <Link href="/policies">Privacy & pilot terms</Link>
          </div>
          <div className="footer-note">
            <Heart size={16} />
            <span>
              Made for local India.
              <br />
              <small>Sample catalogue · no live Maps integration</small>
            </span>
          </div>
        </div>
        <div className="section-wrap footer-bottom">
          <span>
            © {new Date().getFullYear()} DukaanSe. Working name; availability
            not verified.
          </span>
          <span>
            {mode === "demo"
              ? "Local demo · do not enter real personal data"
              : "Request collection only · no payment processing"}
          </span>
        </div>
      </footer>

      {request && (
        <RequestDialog
          shop={request.shop}
          previous={request.previous}
          mode={mode}
          onClose={() => setRequest(null)}
          onTrack={() => {
            setRequest(null);
            setPanel("tracking");
          }}
        />
      )}
      {panel === "tracking" && (
        <TrackingDialog
          onClose={() => setPanel(null)}
          onReuse={(previous) => {
            const choice = previous.shopChoice;
            const shop =
              choice.kind === "catalog"
                ? (shops.find((entry) => entry.id === choice.id) ?? null)
                : null;
            setPanel(null);
            setRequest({ shop, previous });
          }}
        />
      )}
      {panel === "location" && (
        <Dialog title="Your neighbourhood" onClose={() => setPanel(null)}>
          <p className="dialog-description">
            The sample shops are in Lajpat Nagar, Delhi. This is not live Google
            Maps data.
          </p>
          <label className="field">
            Area or PIN code
            <input
              placeholder="Lajpat Nagar or 110024"
              value={locationQuery}
              onChange={(event) => setLocationQuery(event.target.value)}
            />
          </label>
          {locationNotice && (
            <p className="inline-notice" role="status">
              {locationNotice}
            </p>
          )}
          <button
            className="location-option"
            onClick={() => {
              setLocationQuery("Lajpat Nagar");
              setPanel(null);
            }}
          >
            <MapPin size={20} />
            <span>
              <strong>Lajpat Nagar, Delhi</strong>
              <small>Sample neighbourhood · 110024</small>
            </span>
            <Check size={18} />
          </button>
          <button
            className="primary-button full-width"
            onClick={selectLocation}
          >
            Explore this neighbourhood <ArrowRight size={17} />
          </button>
          <button
            className="text-button"
            onClick={() => {
              setPanel(null);
              setRequest({ shop: null });
            }}
          >
            Request a shop in another area <ArrowUpRight size={15} />
          </button>
        </Dialog>
      )}
      {panel === "merchant" && (
        <Dialog
          title="Local shop. Bigger possibilities."
          onClose={() => setPanel(null)}
        >
          <div className="dialog-feature-icon">
            <Store size={34} />
          </div>
          <p className="dialog-description">
            We’re preparing a shopkeeper pilot. Merchant onboarding is not open
            yet, and these sample shops are not enrolled sellers.
          </p>
          <ul className="check-list">
            <li>
              <Check size={17} />
              Keep your shop name and customer relationships.
            </li>
            <li>
              <Check size={17} />
              Confirm stock, prices, and preparation time yourself.
            </li>
            <li>
              <Check size={17} />
              Agree on fees and settlements before accepting orders.
            </li>
            <li>
              <Check size={17} />
              Let customers choose your shop, not a replacement.
            </li>
          </ul>
          <div className="inline-notice">
            Next launch requirements: seller verification, merchant access,
            fulfilment operations, and payment settlement.
          </div>
          <button
            className="primary-button full-width"
            onClick={() => setPanel(null)}
          >
            Got it <Check size={17} />
          </button>
        </Dialog>
      )}
      {panel === "help" && (
        <Dialog title="Help & safety" onClose={() => setPanel(null)}>
          <p className="dialog-description">
            This release collects requests only. It does not buy goods, assign
            riders, or process payments.
          </p>
          <ul className="check-list">
            <li>
              <ShieldCheck size={18} />
              Never send money to a rider’s personal UPI.
            </li>
            <li>
              <Package size={18} />A received request is not a confirmed
              purchase.
            </li>
            <li>
              <BadgeCheck size={18} />
              Prices and substitutions need your approval.
            </li>
            <li>
              <MapPin size={18} />
              Store photos and delivery times are illustrative.
            </li>
          </ul>
          <Link className="primary-button full-width" href="/policies">
            Read privacy & pilot terms <ArrowRight size={17} />
          </Link>
        </Dialog>
      )}
    </>
  );
}
