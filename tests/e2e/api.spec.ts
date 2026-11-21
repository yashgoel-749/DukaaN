import { randomUUID } from "node:crypto";
import { test, expect } from "@playwright/test";

const origin = "http://127.0.0.1:3000";
const draft = () => ({
  id: randomUUID(),
  shop: { kind: "custom", name: "API Demo shop", area: "Lajpat Nagar, Delhi" },
  items: [{ name: "Notebook", quantity: 1 }],
  customer: {
    name: "Demo Customer",
    phone: "9999999999",
    address: "Demo address in Delhi",
  },
  note: "",
  acceptedTerms: true,
});

test("API validates input, rejects foreign origins, and protects owner data", async ({
  request,
  playwright,
}) => {
  await request.get("/api/session");
  const invalid = await request.post("/api/requests", {
    headers: { Origin: origin },
    data: { ...draft(), items: [] },
  });
  expect(invalid.status()).toBe(400);
  const foreign = await request.post("/api/requests", {
    headers: { Origin: "https://untrusted.example" },
    data: draft(),
  });
  expect(foreign.status()).toBe(403);
  const oversized = await request.post("/api/requests", {
    headers: { Origin: origin },
    data: { ...draft(), note: "x".repeat(40000) },
  });
  expect(oversized.status()).toBe(413);
  const input = draft();
  const saved = await request.post("/api/requests", {
    headers: { Origin: origin },
    data: input,
  });
  expect(saved.status()).toBe(201);
  expect(saved.headers()["cache-control"]).toContain("no-store");
  const retry = await request.post("/api/requests", {
    headers: { Origin: origin },
    data: input,
  });
  expect(retry.status()).toBe(201);
  const other = await playwright.request.newContext({ baseURL: origin });
  try {
    await other.get("/api/session");
    expect(await (await other.get("/api/requests")).json()).toMatchObject({
      requests: [],
    });
    expect(
      (
        await other.delete(`/api/requests/${input.id}`, {
          headers: { Origin: origin },
        })
      ).status(),
    ).toBe(404);
  } finally {
    await other.dispose();
  }
  expect(
    (
      await request.delete(`/api/requests/${input.id}`, {
        headers: { Origin: origin },
      })
    ).status(),
  ).toBe(200);
});
