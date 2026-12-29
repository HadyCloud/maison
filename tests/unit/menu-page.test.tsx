import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { MenuPage } from "@/components/sections/menu/MenuPage";
import { fr } from "@/i18n/fr";

vi.mock("lenis/react", () => ({ useLenis: () => undefined }));
vi.mock("@/content/menu", async () => {
  const { menuSchema } = await import("@/content/menu-schema");
  const category = (id: string, alcohol: boolean) => ({
    id,
    name: { fr: id },
    ...(alcohol && { site: { alcohol } }),
    items: [{ id: `${id}-1`, name: { fr: `${id} 1` }, prices: [{ amount: 500 }] }],
  });
  const categories = [category("cafes", false), category("cocktails", true), category("vins", true)];
  return { menu: menuSchema.parse({ version: 1, categories }) };
});

it("opens the alcoholic drinks with one cover, between the two parts of the menu", () => {
  Element.prototype.scrollTo = () => {};
  render(<MenuPage dict={fr} />);
  expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual([
    "cafes",
    "Boissons alcoolisées",
    "cocktails",
    "vins",
  ]);
});
