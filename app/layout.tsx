import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Richtig schreiben - Rechtschreibanalyse",
  description: "KI-gestützte Rechtschreibanalyse mit der Manus-LRS-Analyzer-Methodik (HSP & SLRT-II)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
