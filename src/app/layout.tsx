import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DukaanSe — Your neighbourhood, delivered.",
  description:
    "Request everyday essentials from the local shop you choose. Clear fees, your shopping list, and no substitutions without your approval.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
