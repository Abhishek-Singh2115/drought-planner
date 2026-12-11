import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Noto_Serif_Devanagari } from "next/font/google";
import { AppProvider } from "../components/AppProvider";
import { Footer } from "../components/layout/Footer";
import { Navbar } from "../components/layout/Navbar";
import "./globals.css";

const headingFont = Noto_Serif_Devanagari({
  variable: "--font-heading",
  subsets: ["latin", "devanagari"],
  weight: ["500", "600", "700"],
});

const bodyFont = Noto_Sans_Devanagari({
  variable: "--font-body",
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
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
      className={`${headingFont.variable} ${bodyFont.variable} h-full antialiased`}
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
