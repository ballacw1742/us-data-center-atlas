import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "US Data Center Atlas",
  description:
    "Every existing US data center, derived from OpenStreetMap + PNNL's IM3 atlas. Search, filter, and map 1,479 facilities across all 50 states.",
  keywords: ["data centers", "USA", "infrastructure", "PNNL", "IM3", "OpenStreetMap"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
