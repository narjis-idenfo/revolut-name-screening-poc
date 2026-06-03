import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "greek"],
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Revolut · Name Screening",
  description:
    "AML name screening for PEP, RCA, Sanctions and Adverse Media in Greek & English, powered by Gemini.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="app-shell">
          <header className="topbar">
            <div className="wordmark">
              <span className="logo-dot">R</span>
              <span>Revolut</span>
              <span className="sub">· Name Screening</span>
            </div>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
