"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  Link2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { z } from "zod";
import { formatMoney, shopAnchor, type Shop } from "@/lib/catalog";
import {
  estimateRequest,
  requestDraftSchema,
  requestViewSchema,
  shopChoiceSchema,
  type RequestItem,
  type ListedRequest,
  type RequestView,
  type ShopChoice,
} from "@/lib/requests";
import { Dialog } from "./dialog";

const saveResponseSchema = z.object({ request: requestViewSchema });
const errorSchema = z.object({ error: z.string() });
type Step =
  | { kind: "list" }
  | { kind: "review" }
  | { kind: "saved"; request: RequestView };

export function RequestDialog({
  shop,
  previous,
  mode,
  onClose,
  onTrack,
}: {
  shop: Shop | null;
  previous?: ListedRequest;
  mode: "demo" | "production";
  onClose: () => void;
  onTrack: () => void;
}) {
  const [step, setStep] = useState<Step>({ kind: "list" });
  const [items, setItems] = useState<RequestItem[]>(previous?.items ?? []);
  const [customName, setCustomName] = useState(previous?.shopName ?? "");
  const [customArea, setCustomArea] = useState(previous?.shopArea ?? "");
  const [itemName, setItemName] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [share, setShare] = useState<
    { kind: "idle" } | { kind: "copied" } | { kind: "manual"; url: string }
  >({ kind: "idle" });
  const attempt = useRef<{ payload: string; id: string } | null>(null);
  const shopChoice: ShopChoice = shop
    ? { kind: "catalog", id: shop.id }
    : { kind: "custom", name: customName, area: customArea };
  const estimate = estimateRequest(shopChoice, items);

  async function copyShopLink(selected: Shop) {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = shopAnchor(selected.id);
    try {
      await navigator.clipboard.writeText(url.href);
      setShare({ kind: "copied" });
    } catch {
      setShare({ kind: "manual", url: url.href });
    }
  }

  useEffect(() => {
    let active = true;
    fetch("/api/session", { cache: "no-store" })
      .then((response) => {
        if (!response.ok)
          throw new Error("Could not establish a browser session.");
        if (active) setSessionReady(true);
      })
      .catch(() => {
        if (active)
          setError("Could not connect. Close this form and try again.");
      });
    return () => {
      active = false;
    };
  }, []);

  function addItem(value: string) {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setError("Give the item a name with at least 2 characters.");
      return;
    }
    if (items.length >= 20 && !items.some((item) => item.name === trimmed)) {
      setError("A request can include up to 20 different items.");
      return;
    }
    setItems((current) => {
      const existing = current.findIndex((item) => item.name === trimmed);
      return existing >= 0
        ? current.map((item, index) =>
            index === existing
              ? { ...item, quantity: Math.min(item.quantity + 1, 20) }
              : item,
          )
        : [...current, { name: trimmed, quantity: 1 }];
    });
    setItemName("");
    setError("");
  }

  function review() {
    const choice = shopChoiceSchema.safeParse(shopChoice);
    if (!choice.success) {
      setError(
        "Add your shop’s name and a location with at least 3 characters.",
      );
      return;
    }
    if (!items.length) {
      setError("Add at least one item to your list.");
      return;
    }
    setError("");
    setStep({ kind: "review" });
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !sessionReady) return;
    const payload = {
      shop: shopChoice,
      items,
      customer: { name, phone, address },
      note,
      acceptedTerms,
    };
    const serialized = JSON.stringify(payload);
    if (attempt.current?.payload !== serialized)
      attempt.current = { payload: serialized, id: crypto.randomUUID() };
    const draft = requestDraftSchema.safeParse({
      id: attempt.current.id,
      ...payload,
    });
    if (!draft.success) {
      setError(draft.error.issues[0]?.message ?? "Please check the form.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft.data),
      });
      const body: unknown = await response.json();
      if (!response.ok) {
        const failure = errorSchema.safeParse(body);
        throw new Error(
          failure.success
            ? failure.data.error
            : "Your request could not be saved. Please retry.",
        );
      }
      const saved = saveResponseSchema.parse(body);
      setStep({ kind: "saved", request: saved.request });
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : "Could not save your request. Please retry.",
      );
    } finally {
      setBusy(false);
    }
  }

  const title =
    step.kind === "saved"
      ? "Your request is saved"
      : step.kind === "review"
        ? "A quick check before we begin"
        : shop
          ? `Your list for ${shop.name}`
          : "Request your favourite shop";

  return (
    <Dialog title={title} onClose={busy ? () => undefined : onClose} wide>
      {step.kind === "saved" ? (
        <div className="success-panel">
          <span className="success-icon">
            <CheckCircle2 size={42} />
          </span>
          <h3>A little closer to your local shop.</h3>
          <p>
            Your request for <strong>{step.request.shopName}</strong> has been
            saved.
          </p>
          <div className="awaiting-pill">
            <Clock3 size={16} /> Awaiting shop confirmation
          </div>
          <div className="inline-notice">
            {mode === "demo"
              ? "Demo only: this request is saved on the local server. Nobody has contacted the shop. No purchases, payments, or deliveries will happen."
              : "This request has been recorded. No merchant has confirmed it, no goods have been purchased, and no payment has been taken."}
          </div>
          <div className="request-reference">
            Reference{" "}
            <strong>DS-{step.request.id.slice(0, 8).toUpperCase()}</strong>
          </div>
          <button className="primary-button full-width" onClick={onTrack}>
            View my requests <ArrowRight size={18} />
          </button>
          <button className="text-button" onClick={onClose}>
            Back to the neighbourhood
          </button>
        </div>
      ) : (
        <>
          <div className="form-progress">
            <span className={step.kind === "list" ? "current" : "complete"}>
              <span>{step.kind === "review" ? <Check size={12} /> : "1"}</span>{" "}
              Make your list
            </span>
            <span className="progress-line" />
            <span className={step.kind === "review" ? "current" : ""}>
              <span>2</span> Review & request
            </span>
          </div>
          {mode === "demo" && (
            <div className="demo-form-note">
              <ShieldCheck size={16} />
              <span>
                Demo mode. Use sample details, not real personal data.
              </span>
            </div>
          )}
          {step.kind === "list" ? (
            <div className="request-list-step">
              {previous && (
                <p className="inline-notice">
                  Copied from a past request. Edit the list before submitting.
                  Contact details and notes weren’t copied.
                </p>
              )}
              {!shop ? (
                <div className="field-grid">
                  <label className="field">
                    Shop name
                    <input
                      maxLength={120}
                      placeholder="e.g. Sharma General Store"
                      value={customName}
                      onChange={(event) => setCustomName(event.target.value)}
                    />
                  </label>
                  <label className="field">
                    Shop area / address
                    <input
                      maxLength={200}
                      placeholder="Street, neighbourhood, city"
                      value={customArea}
                      onChange={(event) => setCustomArea(event.target.value)}
                    />
                  </label>
                </div>
              ) : (
                <div className="chosen-shop">
                  <span className="dialog-feature-icon">
                    <ShoppingBag size={23} />
                  </span>
                  <div>
                    <strong>{shop.name}</strong>
                    <span>
                      <MapPin size={12} />
                      {shop.area} · Illustrative shop
                    </span>
                  </div>
                </div>
              )}
              <p className="dialog-description">
                {shop?.description ??
                  "Your choice of shop matters. We’ll never replace it with a different one without asking."}
              </p>
              {shop && (
                <>
                  <button
                    type="button"
                    className="outline-button"
                    onClick={() => void copyShopLink(shop)}
                  >
                    <Link2 size={15} /> Copy shop link
                  </button>
                  {share.kind === "copied" && (
                    <p className="inline-notice" role="status">
                      Shop link copied.
                    </p>
                  )}
                  {share.kind === "manual" && (
                    <label className="field shop-share-field">
                      Copy this shop link manually
                      <input
                        readOnly
                        value={share.url}
                        onFocus={(event) => event.currentTarget.select()}
                      />
                    </label>
                  )}
                  <div className="small-section-label">
                    SAMPLE PICKS <span>Indicative prices only</span>
                  </div>
                  <div className="product-list">
                    {shop.products.map((product) => (
                      <div className="product-row" key={product.name}>
                        <span>
                          {product.name}
                          <small>{formatMoney(product.price)}</small>
                        </span>
                        <button
                          className="add-button"
                          onClick={() => addItem(product.name)}
                          aria-label={`Add ${product.name}`}
                        >
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}
              <form
                className="add-item-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  addItem(itemName);
                }}
              >
                <label className="sr-only" htmlFor="item-name">
                  Item name, brand and size
                </label>
                <input
                  id="item-name"
                  maxLength={120}
                  placeholder="Add an item, brand & size (e.g. milk · 500 ml)"
                  value={itemName}
                  onChange={(event) => setItemName(event.target.value)}
                />
                <button
                  className="icon-button"
                  type="submit"
                  aria-label="Add custom item"
                >
                  <Plus size={20} />
                </button>
              </form>
              <div className="small-section-label">
                YOUR SHOPPING LIST <span>{items.length} items</span>
              </div>
              {!items.length ? (
                <div className="list-empty">
                  <ShoppingBag size={24} />
                  <p>A good list starts with the first item.</p>
                </div>
              ) : (
                <div className="basket-items">
                  {items.map((item, index) => (
                    <div className="basket-row" key={`${item.name}-${index}`}>
                      <span>{item.name}</span>
                      <div className="quantity-control">
                        <button
                          aria-label={`Decrease ${item.name}`}
                          disabled={item.quantity === 1}
                          onClick={() =>
                            setItems(
                              items.map((entry, entryIndex) =>
                                entryIndex === index
                                  ? { ...entry, quantity: entry.quantity - 1 }
                                  : entry,
                              ),
                            )
                          }
                        >
                          <Minus size={12} />
                        </button>
                        <span aria-label={`Quantity for ${item.name}`}>
                          {item.quantity}
                        </span>
                        <button
                          aria-label={`Increase ${item.name}`}
                          disabled={item.quantity === 20}
                          onClick={() =>
                            setItems(
                              items.map((entry, entryIndex) =>
                                entryIndex === index
                                  ? { ...entry, quantity: entry.quantity + 1 }
                                  : entry,
                              ),
                            )
                          }
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <button
                        className="icon-button remove-button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() =>
                          setItems(
                            items.filter(
                              (_, entryIndex) => entryIndex !== index,
                            ),
                          )
                        }
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <div className="inline-notice subtle">
                No medicines, jewellery, alcohol, tobacco, dangerous goods, or
                high-value items in this pilot. All requests require manual
                eligibility checks.
              </div>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button className="primary-button full-width" onClick={review}>
                Review my request <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            <form className="review-step" onSubmit={submit}>
              <button
                type="button"
                className="text-button back-button"
                onClick={() => {
                  setError("");
                  setStep({ kind: "list" });
                }}
              >
                <ArrowLeft size={15} /> Edit shop & items
              </button>
              <div className="review-shop">
                <strong>{shop?.name ?? customName}</strong>
                <span>
                  {items.reduce((sum, item) => sum + item.quantity, 0)} units ·{" "}
                  {shop?.area ?? customArea}
                </span>
              </div>
              <div className="estimate-box">
                <div>
                  <span>
                    {estimate.unknownItems
                      ? "Known items estimate"
                      : "Goods estimate"}
                  </span>
                  <strong>{formatMoney(estimate.goodsEstimate)}</strong>
                </div>
                <div>
                  <span>Delivery fee estimate</span>
                  <strong>{formatMoney(estimate.deliveryFee)}</strong>
                </div>
                <div>
                  <span>Shopping & coordination estimate</span>
                  <strong>{formatMoney(estimate.shoppingFee)}</strong>
                </div>
                <div className="estimate-total">
                  <span>
                    {estimate.unknownItems
                      ? "Known amount + unpriced items"
                      : "Indicative total"}
                  </span>
                  <strong>
                    {formatMoney(estimate.indicativeTotal)}
                    {estimate.unknownItems ? " +" : ""}
                  </strong>
                </div>
                <p>
                  {estimate.unknownItems
                    ? `${estimate.unknownItems} item(s) still need a shop price. This is not a final quote.`
                    : "These are sample prices, not a binding quote."}{" "}
                  Final goods and fees require your approval. Nothing is payable
                  now.
                </p>
              </div>
              <div className="small-section-label">
                DELIVERY DETAILS{" "}
                {mode === "demo" && (
                  <button
                    type="button"
                    onClick={() => {
                      setName("Demo Customer");
                      setPhone("9999999999");
                      setAddress("Demo address, Lajpat Nagar, Delhi 110024");
                    }}
                  >
                    Use sample details
                  </button>
                )}
              </div>
              <div className="field-grid">
                <label className="field">
                  Your name
                  <input
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete={mode === "demo" ? "off" : "name"}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Full name"
                  />
                </label>
                <label className="field">
                  Mobile number
                  <input
                    required
                    type="tel"
                    inputMode="numeric"
                    pattern="[6-9][0-9]{9}"
                    maxLength={10}
                    autoComplete={mode === "demo" ? "off" : "tel-national"}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="10-digit Indian number"
                  />
                </label>
              </div>
              <label className="field">
                Delivery address
                <textarea
                  required
                  minLength={10}
                  maxLength={400}
                  rows={2}
                  autoComplete={mode === "demo" ? "off" : "street-address"}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="House / flat, street, area, city & PIN code"
                />
              </label>
              <label className="field">
                Anything we should know?{" "}
                <span className="optional">Optional</span>
                <textarea
                  maxLength={500}
                  rows={2}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Brands, exact sizes, or no substitutions…"
                />
              </label>
              <label className="checkbox-field">
                <input
                  required
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) => setAcceptedTerms(event.target.checked)}
                />
                <span>
                  I understand this is a request, not a confirmed order. I agree
                  to the{" "}
                  <a href="/policies" target="_blank" rel="noreferrer">
                    pilot terms and privacy notice
                  </a>
                  . Tracking is tied to this browser; clearing cookies loses
                  access.
                </span>
              </label>
              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
              <button
                type="submit"
                className="primary-button full-width"
                disabled={busy || !sessionReady}
              >
                {busy ? (
                  <>
                    <span className="spinner" /> Saving your request…
                  </>
                ) : (
                  <>
                    Submit request · no payment <ArrowRight size={17} />
                  </>
                )}
              </button>
              <p className="form-footnote">
                <ShieldCheck size={13} /> No checkout. No charge. No automatic
                substitutions.
              </p>
            </form>
          )}
        </>
      )}
    </Dialog>
  );
}
