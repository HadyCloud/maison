import { SITE_URL } from "@/config/site";
import type { Menu } from "@/content/menu-schema";
import { type Lang, routes } from "@/i18n";
import { menuText } from "@/lib/format";

export function menuJsonLd(menu: Menu, lang: Lang) {
  return {
    "@context": "https://schema.org",
    "@type": "Menu",
    "@id": `${SITE_URL}${routes.menu}#menu`,
    name: lang === "fr" ? "La Carte de Maison L" : "The Maison L menu",
    inLanguage: lang,
    url: `${SITE_URL}${routes.menu}`,
    hasMenuSection: menu.categories.map((c) => ({
      "@type": "MenuSection",
      name: menuText(c.name, lang),
      hasMenuItem: c.items.map((i) => ({
        "@type": "MenuItem",
        name: menuText(i.name, lang),
        ...(i.description ? { description: menuText(i.description, lang) } : {}),
        ...(i.tags.includes("VG")
          ? { suitableForDiet: "https://schema.org/VeganDiet" }
          : i.tags.includes("V")
            ? { suitableForDiet: "https://schema.org/VegetarianDiet" }
            : {}),
        ...(i.prices.length
          ? {
              offers: i.prices.map(({ value, note }) => ({
                "@type": "Offer",
                ...(note && { name: menuText(note, lang) }),
                price: value.toFixed(2),
                priceCurrency: "EUR",
              })),
            }
          : {}),
      })),
    })),
  };
}
