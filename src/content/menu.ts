/** La carte shown by the pages, read from content/carte.json. The build stops if that file is not valid. */
import carte from "../../content/carte.json" with { type: "json" };
import { menuSchema } from "./menu-schema";

export const menu = menuSchema.parse(carte);

/** The dishes of the home page, in the order of the carte. */
export const signatures = menu.categories.flatMap((c) => c.items).filter((i) => i.featured);
