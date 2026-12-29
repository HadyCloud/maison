import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SignatureCard } from "@/components/sections/home/SignatureCard";
import { AllergenLegend } from "@/components/sections/menu/Allergens";
import { MenuItemRow } from "@/components/sections/menu/MenuItemRow";
import { MenuSection } from "@/components/sections/menu/MenuSection";
import { menu } from "@/content/menu";
import { menuSchema } from "@/content/menu-schema";
import { ar } from "@/i18n/ar";
import { en } from "@/i18n/en";
import { fr } from "@/i18n/fr";
import { formatPrice } from "@/lib/format";
import { menuJsonLd } from "@/lib/menu-jsonld";
import carte from "../../content/carte.json" with { type: "json" };
import { CARTE, dish, fixture } from "../carte-fixture";

type Raw = { id: string; [key: string]: unknown };
/** The fixture with some changes to its first dish. */
const withFirst = (change: object) => {
  const copy = structuredClone(CARTE) as { categories: { items: Raw[] }[] };
  Object.assign(copy.categories[0]?.items[0] ?? {}, change);
  return copy;
};

describe("content/carte.json", () => {
  it("is valid", () => {
    expect(() => menuSchema.parse(carte)).not.toThrow();
    expect(menu.categories.length).toBeGreaterThan(0);
  });

  it("only points to photos that are in public/", () => {
    const files = menu.categories.flatMap((c) =>
      c.items.flatMap(({ photo }) => {
        if (!photo) return [];
        const sets = [photo.srcSet, photo.avif].flatMap((set) => set?.split(", ") ?? []);
        return [photo.src, photo.full, photo.fullAvif, ...sets.map((s) => s.split(" ")[0])];
      }),
    );
    for (const file of files.filter((f) => f !== undefined))
      expect(existsSync(join(__dirname, "../../public", file)), file).toBe(true);
  });
});

describe("reading the carte", () => {
  it("leaves out the sold-out dishes, and the categories they leave empty", () => {
    expect(fixture.categories.map((c) => [c.id, c.items.map((i) => i.id)])).toEqual([
      ["mezzes", ["mouhammara", "kebbe", "a-partager", "vin", "sans-prix"]],
      ["douceurs", ["knefe-ab12"]],
    ]);
  });

  it("gives prices in euros, with their note", () => {
    expect(dish("mouhammara")).toMatchObject({ price: 8.5, priceNote: undefined });
    expect(dish("a-partager")).toMatchObject({ price: 25, priceNote: { en: "per person" } });
    expect(dish("vin").prices).toMatchObject([
      { value: 28, note: { fr: "bouteille" } },
      { value: 6.5, note: { fr: "verre" } },
    ]);
    expect(dish("sans-prix")).toMatchObject({ price: null, prices: [] });
  });

  it("drops the translations of a former French text", () => {
    expect(dish("knefe-ab12").description).toEqual({ fr: "Cheveux d'ange et fleur d'oranger." });
  });

  it("finds every size of our own photos; a photo sent by the restaurateur is shown everywhere", () => {
    expect(dish("mouhammara")).toMatchObject({
      homePhoto: "mouhammara",
      photo: {
        src: "/images/carte/mouhammara-480.webp",
        avif: "/images/carte/mouhammara-240.avif 240w, /images/carte/mouhammara-480.avif 480w",
        full: "/images/carte/mouhammara-full.webp",
      },
    });
    expect(dish("knefe-ab12")).toMatchObject({
      homePhoto: undefined,
      photo: {
        src: "/carte-photos/knefe-ab12-c3d4e5f6-480.jpg",
        full: "/carte-photos/knefe-ab12-c3d4e5f6-1280.jpg",
      },
    });
  });

  it("refuses what the pages cannot show", () => {
    expect(() => menuSchema.parse(withFirst({ id: "kebbe" }))).toThrow(/Duplicate item ids: kebbe/);
    expect(() => menuSchema.parse(withFirst({ photo: undefined, site: {} }))).toThrow(/needs a photo/);
    expect(() => menuSchema.parse(withFirst({ prices: [{ amount: 8.5 }] }))).toThrow();
    expect(() => menuSchema.parse(withFirst({ name: { fr: "" } }))).toThrow();
    expect(() => menuSchema.parse(withFirst({ allergens: ["noix"] }))).toThrow();
  });

  it("formats prices with two decimals per locale", () => {
    expect(formatPrice(8.5, "fr")).toBe("8,50 €");
    expect(formatPrice(9, "en")).toBe("€9.00");
  });
});

describe("menu list rendering", () => {
  const render2 = (ui: React.ReactElement) => render(<ul>{ui}</ul>);

  it("renders name, description and price, and no Arabic name", () => {
    render2(<MenuItemRow item={dish("mouhammara")} dict={fr} />);
    const row = screen.getByTestId("menu-item");
    expect(within(row).getByRole("heading", { name: "Mouhammara" })).toBeInTheDocument();
    expect(within(row).getByText("Poivrons rouges et noix.")).toBeInTheDocument();
    expect(within(row).getByText("8,50 €")).toBeInTheDocument();
    expect(row.querySelector("[lang]")).toBeNull();
  });

  it("shows 'Prix sur place' when a price is not published", () => {
    render2(<MenuItemRow item={dish("sans-prix")} dict={fr} />);
    expect(screen.getByText("Prix sur place")).toBeInTheDocument();
  });

  it("marks per-person pricing and piece counts in English", () => {
    render2(
      <>
        <MenuItemRow item={dish("a-partager")} dict={en} />
        <MenuItemRow item={dish("kebbe")} dict={en} />
      </>,
    );
    expect(screen.getByText("per person")).toBeInTheDocument();
    expect(screen.getByText(/3 pieces/)).toBeInTheDocument();
  });

  it("shows every price of a dish with its label", () => {
    render2(<MenuItemRow item={dish("vin")} dict={fr} />);
    expect(screen.getByText("28,00 €")).toHaveTextContent("28,00 € bouteille");
    expect(screen.getByText("6,50 €")).toHaveTextContent("6,50 € verre");
  });

  it("lists the extras with their price", () => {
    render2(<MenuItemRow item={dish("kebbe")} dict={fr} />);
    expect(screen.getByTestId("menu-item")).toHaveTextContent(
      "En supplément : Sauce tahini +1,50 € · Pain libanais +1,00 €",
    );
  });

  it("shows the French text, marked as French, as long as it is not translated", () => {
    render2(<MenuItemRow item={dish("knefe-ab12")} dict={ar} />);
    const description = screen.getByText("Cheveux d'ange et fleur d'oranger.");
    expect(description).toHaveAttribute("lang", "fr");
    expect(description).toHaveAttribute("dir", "ltr");
    expect(screen.getByRole("heading", { name: "Knefé au fromage" }).firstChild).toHaveAttribute(
      "lang",
      "fr",
    );
  });

  it("shows the allergens as icons, with their names in the language of the page", () => {
    render2(
      <>
        <MenuItemRow item={dish("mouhammara")} dict={en} />
        <MenuItemRow item={dish("sans-prix")} dict={en} />
      </>,
    );
    const [some, none] = screen.getAllByTestId("menu-item");
    const icons = within(some as HTMLElement).getByLabelText("Allergens: Nuts, Sesame");
    expect(icons.querySelectorAll("svg")).toHaveLength(2);
    expect(none?.querySelector("details")).toBeNull();
  });

  it("shows a small photo only for items that have one", () => {
    render2(
      <>
        <MenuItemRow item={dish("mouhammara")} dict={fr} />
        <MenuItemRow item={dish("knefe-ab12")} dict={fr} />
        <MenuItemRow item={dish("kebbe")} dict={fr} />
      </>,
    );
    const [ours, sent, none] = screen.getAllByTestId("menu-item");
    expect(ours?.querySelector("img")).toHaveAttribute("src", "/images/carte/mouhammara-480.webp");
    expect(ours?.querySelector("source")).toHaveAttribute(
      "srcset",
      "/images/carte/mouhammara-240.avif 240w, /images/carte/mouhammara-480.avif 480w",
    );
    expect(sent?.querySelector("img")).toHaveAttribute("src", "/carte-photos/knefe-ab12-c3d4e5f6-480.jpg");
    expect(sent?.querySelector("source")).toBeNull();
    expect(none?.querySelector("img")).toBeNull();
    // The photo is the only interactive element: a button that offers to enlarge it.
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(ours?.querySelector("button")).toHaveAccessibleName("Agrandir la photo, Mouhammara");
  });

  it("renders a whole category with its heading and count", () => {
    const [category] = fixture.categories;
    if (!category) throw new Error("no category");
    render(<MenuSection category={category} dict={fr} />);
    expect(screen.getByRole("heading", { level: 2, name: "Mezzés" })).toBeInTheDocument();
    expect(screen.getAllByTestId("menu-item")).toHaveLength(category.items.length);
  });
});

describe("the end of the carte", () => {
  it("names the icons that are used, and only them", () => {
    render(<AllergenLegend menu={fixture} dict={fr} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "Gluten",
      "Fruits à coque",
      "Sésame",
    ]);
    expect(screen.getByText(/^Un plat sans icône peut quand même contenir un allergène/)).toBeInTheDocument();
  });

  it("says how to know the allergens as long as no dish lists any", () => {
    const categories = fixture.categories.map((c) => ({
      ...c,
      items: c.items.map((i) => ({ ...i, allergens: [] })),
    }));
    render(<AllergenLegend menu={{ categories }} dict={fr} />);
    expect(screen.getByText(fr.menuPage.allergens)).toBeInTheDocument();
    expect(screen.queryByRole("list")).toBeNull();
  });
});

describe("a signature on the home page", () => {
  it("shows the photo the restaurateur sent", () => {
    render(<SignatureCard item={dish("knefe-ab12")} index={0} lang="fr" priceTbd="" />);
    const img = screen.getByRole("img", { name: "Knefé au fromage" });
    expect(img).toHaveAttribute("src", "/carte-photos/knefe-ab12-c3d4e5f6-1280.jpg");
  });
});

it("tells Google what the page shows", () => {
  const { hasMenuSection } = menuJsonLd(fixture, "en");
  expect(hasMenuSection.map((s) => s.name)).toEqual(["Mezze", "Sweets"]);
  expect(hasMenuSection[0]?.hasMenuItem[0]).toMatchObject({
    description: "Red peppers and walnuts.",
    suitableForDiet: "https://schema.org/VeganDiet",
    offers: [{ price: "8.50", priceCurrency: "EUR" }],
  });
  expect(hasMenuSection[1]?.hasMenuItem[0]?.name).toBe("Knefé au fromage");
});
