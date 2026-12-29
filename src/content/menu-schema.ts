/**
 * La carte, as written in content/carte.json. The restaurateur changes that file in Locabey Editor (repo
 * HadyCloud/locabey-editor, which owns the format): each publication there is a commit here. This schema checks the
 * file when the site is built, and turns it into what the pages show.
 */
import { z } from "zod";
import { ALLERGEN_KEYS } from "./allergens";
import { cartePhoto } from "./carte-photos";

/** French, and the translations that are up to date. The pages show the French when one is missing. */
export type Text = { fr: string; en?: string; ar?: string };

const text = z
  .object({
    fr: z.string().min(1),
    en: z.string().min(1).optional(),
    ar: z.string().min(1).optional(),
    /** Languages whose translation is the one of a former French text. */
    stale: z.array(z.string()).default([]),
  })
  .transform(
    ({ fr, en, ar, stale }): Text => ({
      fr,
      ...(en && !stale.includes("en") && { en }),
      ...(ar && !stale.includes("ar") && { ar }),
    }),
  );

/** Integers, in cents. */
const amount = z.int().positive();

const menuItemSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    name: text,
    description: text.optional(),
    /** One price, with an optional note ("par personne"), or several ("bouteille", "verre"). None: "Prix sur place". */
    prices: z.array(z.object({ label: text.optional(), amount })),
    addons: z.array(z.object({ name: text, amount })).default([]),
    allergens: z.array(z.enum(ALLERGEN_KEYS)).default([]),
    photo: z.object({ small: z.string(), large: z.string() }).optional(),
    /** Sold out: not shown. */
    hidden: z.boolean().default(false),
    /** One of the signatures of the home page. */
    featured: z.boolean().default(false),
    /** What only this site knows about a dish. The editor keeps it as it is. */
    site: z
      .object({
        pieces: z.int().positive().optional(),
        /** Diets go to Google (menu-jsonld.ts); the other tags are not shown. */
        tags: z.array(z.enum(["V", "VG", "SG", "EPICE", "A_PARTAGER"])).default([]),
        /** Photo of the dish on the home page, when it is a signature: an id of photo-map.ts. */
        homePhoto: z.string().optional(),
      })
      .prefault({}),
  })
  .transform(({ prices, addons, photo: files, site, ...item }) => {
    const photo = files && cartePhoto(files);
    return {
      ...item,
      /** Euros. */
      prices: prices.map((p) => ({ value: p.amount / 100, note: p.label })),
      /** The first one, for the home page. */
      price: prices[0] ? prices[0].amount / 100 : null,
      priceNote: prices[0]?.label,
      addons: addons.map((a) => ({ name: a.name, price: a.amount / 100 })),
      photo,
      pieces: site.pieces,
      tags: site.tags,
      // A photo sent by the restaurateur replaces the former one everywhere, home page included.
      homePhoto: photo?.sent ? undefined : site.homePhoto,
    };
  });
export type MenuItem = z.infer<typeof menuItemSchema>;

const menuCategorySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: text,
  /** false: a plain list without photos (drinks…). */
  photos: z.boolean().default(true),
  /** `alcohol`: in the second part of the menu, after its own cover. The editor keeps it as it is. */
  site: z.object({ alcohol: z.boolean().default(false) }).prefault({}),
  items: z.array(menuItemSchema),
});
export type MenuCategory = z.infer<typeof menuCategorySchema>;

export const menuSchema = z
  .object({ version: z.literal(1), categories: z.array(menuCategorySchema).min(1) })
  .superRefine((menu, ctx) => {
    const issue = (message: string) => ctx.addIssue({ code: "custom", message });
    const items = menu.categories.flatMap((c) => c.items);
    const ids = items.map((i) => i.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dupes.length) issue(`Duplicate item ids: ${dupes.join(", ")}`);
    for (const { id, featured, photo, homePhoto } of items) {
      if (featured && !photo && !homePhoto) issue(`Signature "${id}" needs a photo`);
    }
  })
  .transform(({ categories }) => ({
    categories: categories
      .map((c) => ({ ...c, items: c.items.filter((i) => !i.hidden) }))
      .filter((c) => c.items.length > 0),
  }));
export type Menu = z.infer<typeof menuSchema>;
