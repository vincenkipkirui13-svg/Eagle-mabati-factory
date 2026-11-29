import type { Metadata } from "next";
import {getSiteSettings} from "@/lib/site-data";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
 const settings = await getSiteSettings();
 const icon = settings.siteIcon || undefined;
 return {
  title: "Eagle Mabati Ltd | Roofing Products & Quotations in Kenya",
  description: "Explore roofing profiles and request product information or a quotation from Eagle Mabati Ltd. Nairobi, Embu and customers across Kenya.",
  metadataBase: new URL("https://eagle-mabati-factory-zeta.vercel.app"),
  icons: icon ? { icon, shortcut: icon, apple: icon } : undefined,
  openGraph: { title: "Eagle Mabati Ltd", description: "Roofing options for homes, businesses and building projects.", type: "website" }
 };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
 return <html lang="en"><body>{children}</body></html>;
}
