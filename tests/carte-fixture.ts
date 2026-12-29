import { menuSchema } from "@/content/menu-schema";

/**
 * A small carte with one of everything, in the format of content/carte.json. The restaurateur changes the real one
 * at any time: no test may depend on its dishes.
 */
export const CARTE = {
  version: 1,
  languages: ["fr", "en", "ar"],
  categories: [
    {
      id: "mezzes",
      name: { fr: "Mezzés", en: "Mezze", ar: "مازة" },
      items: [
        {
          id: "mouhammara",
          name: { fr: "Mouhammara", en: "Mouhammara", ar: "محمّرة" },
          description: {
            fr: "Poivrons rouges et noix.",
            en: "Red peppers and walnuts.",
            ar: "فلفل أحمر وجوز.",
          },
          prices: [{ amount: 850 }],
          allergens: ["nuts", "sesame"],
          photo: {
            small: "public/images/carte/mouhammara-480.webp",
            large: "public/images/carte/mouhammara-full.webp",
          },
          featured: true,
          site: { tags: ["VG"], homePhoto: "mouhammara" },
        },
        {
          id: "kebbe",
          name: { fr: "Kebbé citrouille", en: "Pumpkin kibbeh", ar: "كبّة قرع" },
          prices: [{ amount: 900 }],
          addons: [
            { name: { fr: "Sauce tahini", en: "Tahini sauce", ar: "طرطور" }, amount: 150 },
            { name: { fr: "Pain libanais" }, amount: 100 },
          ],
          allergens: ["gluten", "nuts"],
          site: { pieces: 3 },
        },
        {
          id: "a-partager",
          name: { fr: "Mezzé du chef", en: "Chef's mezze", ar: "مازة الشيف" },
          prices: [{ label: { fr: "par personne", en: "per person", ar: "للشخص" }, amount: 2500 }],
        },
        {
          id: "vin",
          name: { fr: "Vin rouge", en: "Red wine", ar: "نبيذ أحمر" },
          prices: [
            { label: { fr: "bouteille", en: "bottle", ar: "زجاجة" }, amount: 2800 },
            { label: { fr: "verre", en: "glass", ar: "كأس" }, amount: 650 },
          ],
        },
        { id: "sans-prix", name: { fr: "Poisson du jour" }, prices: [] },
        { id: "epuise", name: { fr: "Halloumi" }, prices: [{ amount: 900 }], hidden: true },
      ],
    },
    {
      id: "douceurs",
      name: { fr: "Douceurs", en: "Sweets", ar: "حلويات" },
      items: [
        {
          // Added by the restaurateur: French only, and a photo sent from Locabey Editor.
          id: "knefe-ab12",
          name: { fr: "Knefé au fromage" },
          description: { fr: "Cheveux d'ange et fleur d'oranger.", en: "Former text.", stale: ["en"] },
          prices: [{ amount: 750 }],
          photo: {
            small: "public/carte-photos/knefe-ab12-c3d4e5f6-480.jpg",
            large: "public/carte-photos/knefe-ab12-c3d4e5f6-1280.jpg",
          },
          featured: true,
          site: { homePhoto: "houmous" },
        },
      ],
    },
    {
      id: "vide",
      name: { fr: "Suggestions" },
      items: [{ id: "suggestion", name: { fr: "Suggestion" }, prices: [{ amount: 1000 }], hidden: true }],
    },
  ],
};

export const fixture = menuSchema.parse(CARTE);

export function dish(id: string) {
  const found = fixture.categories.flatMap((c) => c.items).find((i) => i.id === id);
  if (!found) throw new Error(`no dish ${id}`);
  return found;
}
