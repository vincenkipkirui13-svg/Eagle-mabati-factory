import { list } from "@vercel/blob";
export type SiteSettings = { whatsapp: string; phone: string; photos: string[] };
export const defaultSettings: SiteSettings = {
  whatsapp: "254751993244",
  phone: "0751 993 244",
  photos: [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=85",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=85",
    "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=900&q=85"
  ]
};
export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const result = await list({ prefix: "eagle-site/site-settings.json", limit: 1 });
    if (!result.blobs[0]) return defaultSettings;
    const response = await fetch(result.blobs[0].url, { cache: "no-store" });
    if (!response.ok) return defaultSettings;
    const value = await response.json();
    return {
      whatsapp: String(value.whatsapp || defaultSettings.whatsapp).replace(/\D/g, ""),
      phone: String(value.phone || defaultSettings.phone),
      photos: Array.isArray(value.photos) ? value.photos.filter((x: unknown) => typeof x === "string").slice(0, 30) : defaultSettings.photos
    };
  } catch { return defaultSettings; }
}
