export const categories = [
  "All shops",
  "Groceries",
  "Sweets & bakery",
  "Stationery",
  "Home & hardware",
  "Flowers & gifts",
  "Pet essentials",
];

export type Shop = {
  id: string;
  name: string;
  category: string;
  area: string;
  distance: number;
  estimate: string;
  image: string;
  accent: string;
  tag: string;
  description: string;
  products: { name: string; price: number }[];
};

export const shops: Shop[] = [
  {
    id: "everyday",
    name: "Everyday Kirana",
    category: "Groceries",
    area: "Lajpat Nagar II",
    distance: 0.8,
    estimate: "35–50 min",
    accent: "#e9f0dd",
    tag: "Daily essentials",
    image: "photo-1542838132-92c53300491e",
    description:
      "Your everyday staples, familiar brands, and a little neighbourhood warmth.",
    products: [
      { name: "Aashirvaad atta · 1 kg", price: 65 },
      { name: "Amul milk · 500 ml", price: 30 },
      { name: "Toor dal · 1 kg", price: 160 },
    ],
  },
  {
    id: "sweet",
    name: "The Sweet Corner",
    category: "Sweets & bakery",
    area: "Central Market",
    distance: 1.2,
    estimate: "40–55 min",
    accent: "#f9e8d7",
    tag: "A local favourite",
    image: "photo-1509440159596-0249088772ff",
    description:
      "Something sweet for the little celebrations. Request your favourite treats.",
    products: [
      { name: "Assorted mithai · 500 g", price: 320 },
      { name: "Butter cookies · 250 g", price: 150 },
      { name: "Fresh bread · 400 g", price: 55 },
    ],
  },
  {
    id: "paper",
    name: "Paper & Pencil",
    category: "Stationery",
    area: "Lajpat Nagar I",
    distance: 1.5,
    estimate: "35–50 min",
    accent: "#e6e5fa",
    tag: "School & office",
    image: "photo-1455390582262-044cdead277a",
    description:
      "From a forgotten notebook to your next big idea. Get the supplies you need.",
    products: [
      { name: "Ruled notebook · 200 pages", price: 80 },
      { name: "Blue pens · pack of 5", price: 50 },
      { name: "A4 paper · 100 sheets", price: 120 },
    ],
  },
  {
    id: "home",
    name: "Home Handy",
    category: "Home & hardware",
    area: "Amar Colony",
    distance: 2,
    estimate: "45–60 min",
    accent: "#deebef",
    tag: "Little home fixes",
    image: "photo-1581783898377-1c85bf937427",
    description:
      "Those small but important things that keep your home running.",
    products: [
      { name: "LED bulb · 9 W", price: 110 },
      { name: "Measuring tape · 3 m", price: 150 },
      { name: "AA batteries · pack of 4", price: 100 },
    ],
  },
  {
    id: "bloom",
    name: "Bloom Room",
    category: "Flowers & gifts",
    area: "Defence Colony",
    distance: 2.4,
    estimate: "45–65 min",
    accent: "#f3e3eb",
    tag: "Make their day",
    image: "photo-1490750967868-88aa4486c946",
    description: "A thoughtful bunch, a handwritten note, a reason to smile.",
    products: [
      { name: "Seasonal flower bunch", price: 350 },
      { name: "Greeting card", price: 80 },
      { name: "Gift wrap", price: 40 },
    ],
  },
  {
    id: "paws",
    name: "Paws & Pantry",
    category: "Pet essentials",
    area: "East of Kailash",
    distance: 2.8,
    estimate: "50–70 min",
    accent: "#f3edda",
    tag: "For your best friend",
    image: "photo-1583337130417-3346a1be7dee",
    description:
      "Food, treats, and daily essentials for the furry member of your family.",
    products: [
      { name: "Adult dog food · 1 kg", price: 280 },
      { name: "Dog treats · 100 g", price: 120 },
      { name: "Pet waste bags · 20 pcs", price: 90 },
    ],
  },
];

export function shopAnchor(id: Shop["id"]) {
  return `shop-${id}`;
}

export function shopImage(photo: string, width = 400) {
  return `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${width}&q=80`;
}

export function shopImageSrcSet(photo: string) {
  return [240, 400, 560, 800, 1200]
    .map((width) => `${shopImage(photo, width)} ${width}w`)
    .join(", ");
}

export function formatMoney(rupees: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}
