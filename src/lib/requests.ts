import { z } from "zod";
import { shops } from "./catalog";

export const requestIdSchema = z.uuid();
export const itemSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Item names need at least 2 characters.")
      .max(120),
    quantity: z.number().int().min(1).max(20),
  })
  .strict();
export const shopChoiceSchema = z.discriminatedUnion("kind", [
  z
    .object({
      kind: z.literal("catalog"),
      id: z
        .string()
        .refine(
          (id) => shops.some((shop) => shop.id === id),
          "Choose an existing sample shop.",
        ),
    })
    .strict(),
  z
    .object({
      kind: z.literal("custom"),
      name: z.string().trim().min(2).max(120),
      area: z.string().trim().min(3).max(200),
    })
    .strict(),
]);

const excludedItems =
  /\b(medicine|medicines|prescription|insulin|antibiotic|jewellery|jewelry|gold|diamond|alcohol|beer|wine|cigarette|tobacco|weapon|gun|ammunition|narcotic)\b/i;

export const requestDraftSchema = z
  .object({
    id: requestIdSchema,
    shop: shopChoiceSchema,
    items: z.array(itemSchema).min(1, "Add at least one item.").max(20),
    customer: z
      .object({
        name: z.string().trim().min(2).max(80),
        phone: z
          .string()
          .trim()
          .regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number."),
        address: z
          .string()
          .trim()
          .min(10, "Add a complete delivery address.")
          .max(400),
      })
      .strict(),
    note: z.string().trim().max(500),
    acceptedTerms: z.literal(true, { error: "Please accept the pilot terms." }),
  })
  .strict()
  .superRefine((draft, context) => {
    const content = [
      ...draft.items.map((item) => item.name),
      draft.note,
      draft.shop.kind === "custom" ? draft.shop.name : "",
    ].join(" ");
    if (excludedItems.test(content))
      context.addIssue({
        code: "custom",
        path: ["items"],
        message:
          "This pilot does not accept medicines, jewellery, alcohol, tobacco, weapons, or other restricted goods.",
      });
  });

export type RequestDraft = z.infer<typeof requestDraftSchema>;
export type RequestItem = z.infer<typeof itemSchema>;
export type ShopChoice = z.infer<typeof shopChoiceSchema>;

export function estimateRequest(choice: ShopChoice, items: RequestItem[]) {
  const shop =
    choice.kind === "catalog"
      ? shops.find((candidate) => candidate.id === choice.id)
      : undefined;
  const deliveryFee = shop ? 29 + Math.ceil(shop.distance) * 10 : 59;
  const shoppingFee = shop ? 20 : 40;
  let goodsEstimate = 0;
  let unknownItems = 0;
  for (const item of items) {
    const product = shop?.products.find(
      (product) => product.name === item.name,
    );
    if (product) goodsEstimate += product.price * item.quantity;
    else unknownItems += 1;
  }
  return {
    deliveryFee,
    shoppingFee,
    goodsEstimate,
    unknownItems,
    indicativeTotal: goodsEstimate + deliveryFee + shoppingFee,
  };
}

const estimateSchema = z
  .object({
    deliveryFee: z.number(),
    shoppingFee: z.number(),
    goodsEstimate: z.number(),
    unknownItems: z.number(),
    indicativeTotal: z.number(),
  })
  .strict();
export const requestViewSchema = z
  .object({
    id: requestIdSchema,
    createdAt: z.iso.datetime(),
    status: z.literal("awaiting_confirmation"),
    shopName: z.string(),
    shopArea: z.string(),
    items: z.array(itemSchema),
    estimate: estimateSchema,
    mode: z.enum(["demo", "production"]),
  })
  .strict();
const listedRequestSchema = requestViewSchema.extend({
  shopChoice: shopChoiceSchema,
});

export type ListedRequest = z.infer<typeof listedRequestSchema>;

export const requestListSchema = z
  .object({
    requests: z.array(listedRequestSchema),
    mode: z.enum(["demo", "production"]),
  })
  .strict();
export type RequestView = z.infer<typeof requestViewSchema>;

export const storedRequestSchema = z
  .object({
    ownerHash: z.string().regex(/^[a-f0-9]{64}$/),
    fingerprint: z.string().regex(/^[a-f0-9]{64}$/),
    draft: requestDraftSchema,
    view: requestViewSchema,
  })
  .strict();

export function createRequestView({
  draft,
  mode,
  createdAt,
}: {
  draft: RequestDraft;
  mode: "demo" | "production";
  createdAt: string;
}): RequestView {
  const shop =
    draft.shop.kind === "catalog"
      ? shops.find(
          (shop) => draft.shop.kind === "catalog" && shop.id === draft.shop.id,
        )
      : undefined;
  return {
    id: draft.id,
    createdAt,
    status: "awaiting_confirmation",
    mode,
    shopName:
      draft.shop.kind === "custom"
        ? draft.shop.name
        : (shop?.name ?? "Sample shop"),
    shopArea:
      draft.shop.kind === "custom" ? draft.shop.area : (shop?.area ?? "Delhi"),
    items: draft.items,
    estimate: estimateRequest(draft.shop, draft.items),
  };
}
