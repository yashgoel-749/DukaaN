import { describe, expect, it } from "vitest";
import {
  createRequestView,
  estimateRequest,
  requestDraftSchema,
} from "../src/lib/requests";

const valid = {
  id: "617f24d9-5142-4a27-9a9f-85f276275e21",
  shop: { kind: "catalog", id: "everyday" },
  items: [{ name: "Amul milk · 500 ml", quantity: 2 }],
  customer: {
    name: "Demo Customer",
    phone: "9999999999",
    address: "Demo address, Lajpat Nagar, Delhi 110024",
  },
  note: "No substitutions",
  acceptedTerms: true,
};

describe("shop requests", () => {
  it("accepts a valid request and trims boundary strings", () => {
    const draft = requestDraftSchema.parse({
      ...valid,
      customer: { ...valid.customer, name: "  Demo Customer  " },
    });
    expect(draft.customer.name).toBe("Demo Customer");
  });

  it.each([
    { ...valid, items: [] },
    { ...valid, items: [{ name: "Milk", quantity: 0 }] },
    { ...valid, items: [{ name: "Milk", quantity: 1.5 }] },
    { ...valid, items: [{ name: "Milk", quantity: 21 }] },
    { ...valid, acceptedTerms: false },
    { ...valid, shop: { kind: "catalog", id: "nonexistent" } },
    { ...valid, customer: { ...valid.customer, phone: "12345" } },
    { ...valid, status: "delivered" },
    { ...valid, items: [{ name: "Insulin medicine", quantity: 1 }] },
  ])("rejects invalid or out-of-scope input", (draft) => {
    expect(requestDraftSchema.safeParse(draft).success).toBe(false);
  });

  it("allows an unlisted shop with its own name and location", () => {
    const draft = requestDraftSchema.parse({
      ...valid,
      shop: {
        kind: "custom",
        name: "Demo General Store",
        area: "Demo street, Pune",
      },
    });
    const view = createRequestView({
      draft,
      mode: "demo",
      createdAt: "2026-11-22T10:00:00.000Z",
    });
    expect(view.shopName).toBe("Demo General Store");
    expect(view.shopArea).toBe("Demo street, Pune");
    expect(view.status).toBe("awaiting_confirmation");
    expect(view).not.toHaveProperty("customer");
  });

  it("uses catalogue prices and quantity, not caller-supplied prices", () => {
    const estimate = estimateRequest({ kind: "catalog", id: "everyday" }, [
      { name: "Amul milk · 500 ml", quantity: 2 },
    ]);
    expect(estimate).toEqual({
      goodsEstimate: 60,
      deliveryFee: 39,
      shoppingFee: 20,
      unknownItems: 0,
      indicativeTotal: 119,
    });
    expect(
      requestDraftSchema.safeParse({
        ...valid,
        items: [{ name: "Milk", quantity: 1, price: 1 }],
      }).success,
    ).toBe(false);
  });

  it("keeps unpriced custom items out of a falsely complete total", () => {
    const estimate = estimateRequest(
      { kind: "custom", name: "Demo shop", area: "Delhi" },
      [{ name: "Specific part", quantity: 1 }],
    );
    expect(estimate).toEqual({
      goodsEstimate: 0,
      deliveryFee: 59,
      shoppingFee: 40,
      unknownItems: 1,
      indicativeTotal: 99,
    });
  });
});
