import type { Metadata } from "next";
import { Fraunces, Hind, Tiro_Devanagari_Hindi } from "next/font/google";
import { AppProvider } from "../components/AppProvider";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const hind = Hind({
  variable: "--font-hind",
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
});

const tiroHindi = Tiro_Devanagari_Hindi({
  variable: "--font-tiro-hindi",
  subsets: ["devanagari"],
  weight: ["400"],
});

export const metadata: Metadata = {
  title: "Gaon ka khata — Village Drought & Water Planner",
  description:
    "Village water ledger for seasonal supply-demand budgeting, drought risk assessment, and mitigation planning.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${hind.variable} ${tiroHindi.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <AppProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
