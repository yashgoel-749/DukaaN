import { Storefront } from "@/components/storefront";

export default function Home() {
  return (
    <Storefront
      mode={process.env.APP_MODE === "production" ? "production" : "demo"}
    />
  );
}
