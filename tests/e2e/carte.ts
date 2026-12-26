import { menu, signatures } from "@/content/menu";

/**
 * What the site shows right now. The restaurateur changes the carte at any time: the tests ask it for a category
 * or a dish instead of naming one.
 */
const { categories } = menu;

function some<T>(value: T | undefined): T {
  if (value === undefined) throw new Error("content/carte.json is empty");
  return value;
}

export { signatures };
export const firstCategory = some(categories[0]);
export const middleCategory = some(categories[Math.floor(categories.length / 2)]);
export const dishWithPhoto = some(
  categories.flatMap((c) => c.items).find((i) => i.photo && i.price !== null),
);
