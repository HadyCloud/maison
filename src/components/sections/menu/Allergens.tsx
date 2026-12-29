import {
  ALLERGEN_KEYS,
  ALLERGENS,
  ALLERGENS_NOTE,
  ALLERGENS_TITLE,
  type Allergen,
} from "@/content/allergens";
import type { Menu } from "@/content/menu-schema";
import type { Dictionary, Lang } from "@/i18n";

function AllergenIcon({ allergen }: { allergen: Allergen }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-[1.125rem] shrink-0 lg:size-5"
    >
      <path d={ALLERGENS[allergen].icon} />
    </svg>
  );
}

/** The allergens of a dish, as icons: touching them shows their names. */
export function DishAllergens({ allergens, lang }: { allergens: Allergen[]; lang: Lang }) {
  if (allergens.length === 0) return null;
  const names = allergens.map((key) => ALLERGENS[key][lang]).join(", ");
  return (
    <details className="group mt-1 text-muted">
      <summary
        aria-label={`${ALLERGENS_TITLE[lang]}: ${names}`}
        className="-mx-2.5 flex w-fit cursor-pointer list-none flex-wrap gap-x-3 gap-y-1 px-2.5 py-2 [&::-webkit-details-marker]:hidden"
      >
        {allergens.map((key) => (
          <span key={key} title={ALLERGENS[key][lang]} className="flex items-center gap-1.5">
            <AllergenIcon allergen={key} />
            <span className="hidden text-sm group-open:inline">{ALLERGENS[key][lang]}</span>
          </span>
        ))}
      </summary>
    </details>
  );
}

/** At the end of the carte: what the icons mean. Without any, how to know the allergens. */
export function AllergenLegend({ menu, dict }: { menu: Menu; dict: Dictionary }) {
  const lang = dict.lang as Lang;
  const items = menu.categories.flatMap((c) => c.items);
  const used = ALLERGEN_KEYS.filter((key) => items.some((i) => i.allergens.includes(key)));
  if (used.length === 0)
    return (
      <p id="allergenes" className="label mt-12 text-muted md:text-center">
        {dict.menuPage.allergens}
      </p>
    );
  return (
    <section id="allergenes" className="mt-12 text-muted md:text-center">
      <h2 className="label">{ALLERGENS_TITLE[lang]}</h2>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3 md:justify-center">
        {used.map((key) => (
          <li key={key} className="flex items-center gap-2">
            <AllergenIcon allergen={key} />
            {ALLERGENS[key][lang]}
          </li>
        ))}
      </ul>
      <p className="mt-4">{ALLERGENS_NOTE[lang]}</p>
    </section>
  );
}
