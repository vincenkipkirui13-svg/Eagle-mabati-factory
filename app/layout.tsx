import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eagle Mabati Ltd | Quality Roofing Solutions in Kenya",
  description: "Explore quality roofing sheets and roofing solutions from Eagle Mabati Ltd. Serving Nairobi, Embu and customers across Kenya.",
  metadataBase: new URL("https://eagle-mabati-factory-theta.vercel.app"),
  openGraph: { title: "Eagle Mabati Ltd", description: "Reliable roofing solutions, made for Kenya.", type: "website" }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
