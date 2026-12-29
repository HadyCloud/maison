import { MenuText } from "@/components/ui/MenuText";
import { CARTE_SIZES } from "@/content/carte-photos";
import type { MenuItem } from "@/content/menu-schema";
import type { Dictionary, Lang } from "@/i18n";
import { cn, formatPrice, menuText } from "@/lib/format";
import { DishAllergens } from "./Allergens";
import { MenuPhoto } from "./MenuPhoto";

/**
 * One dish: name and price on the first line, description, allergens, extras. A small photo on the left when it has one.
 * `compact`: a lower card, for the categories without photos.
 */
export function MenuItemRow({
  item,
  dict,
  compact = false,
}: {
  item: MenuItem;
  dict: Dictionary;
  compact?: boolean;
}) {
  const lang = dict.lang as Lang;
  const { photo } = item;
  const prices = item.prices.length
    ? item.prices.map(({ value, note }) => ({ text: formatPrice(value, lang), note }))
    : [{ text: dict.menuPage.priceTbd, note: undefined }];
  const name = menuText(item.name, lang);
  const words = name.split(" ");
  const last = words.pop();
  const lead = words.length ? `${words.join(" ")} ` : "";
  return (
    <li
      id={item.id}
      data-testid="menu-item"
      className={cn(
        "grid gap-x-5 border-rule border-b py-5 sm:gap-x-6",
        // The column of the photo stays, empty, among dishes that have one: the prices line up.
        (photo || !compact) && "grid-cols-[1fr_4rem] sm:grid-cols-[1fr_5rem]",
        compact ? "lg:items-start" : "lg:min-h-[12.1rem] lg:items-center",
        "lg:gap-x-7 lg:rounded-[1.5rem] lg:border-0 lg:bg-paper-deep/60 lg:p-5",
        photo ? "lg:grid-cols-[9.35rem_1fr]" : "lg:grid-cols-1",
      )}
    >
      <div className="min-w-0 lg:order-2">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="display text-dish text-fg lg:text-[1.65rem]">
            <MenuText text={item.name} lang={lang}>
              {lead}
              <span className="whitespace-nowrap">{last}</span>
            </MenuText>
            {item.pieces && (
              <span className="label ml-3 align-middle text-muted">
                {item.pieces} {dict.menuPage.pieces}
              </span>
            )}
          </h3>
          {prices.length === 1 && (
            <span
              aria-hidden="true"
              className="hidden flex-1 -translate-y-1.5 self-end border-fg/25 border-b border-dotted lg:block"
            />
          )}
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            {prices.map(({ text, note }) => (
              <p
                key={`${note?.fr} ${text}`}
                className="label tabular whitespace-nowrap rounded-full bg-paper-deep px-2.5 py-0.5 text-wood-ink lg:bg-forest lg:px-4 lg:py-1.5 lg:text-base lg:text-paper"
              >
                {text}{" "}
                {note && (
                  <span className="ms-1 text-muted lg:text-paper/80">
                    <MenuText text={note} lang={lang} />
                  </span>
                )}
              </p>
            ))}
          </div>
        </div>
        {item.description && (
          <p className="mt-2 max-w-[56ch] text-fg/85 lg:text-lg">
            <MenuText text={item.description} lang={lang} />
          </p>
        )}
        <DishAllergens allergens={item.allergens} lang={lang} />
        {item.addons.length > 0 && (
          <p className="mt-2 max-w-[56ch] text-muted">
            {dict.menuPage.extras}{" "}
            {item.addons.map((addon, i) => (
              <span key={addon.name.fr}>
                {i > 0 && " · "}
                <MenuText text={addon.name} lang={lang} />{" "}
                <span dir="ltr" className="whitespace-nowrap">
                  +{formatPrice(addon.price, lang)}
                </span>
              </span>
            ))}
          </p>
        )}
      </div>
      {photo && (
        <MenuPhoto
          photo={photo}
          name={name}
          title={<MenuText text={item.name} lang={lang} />}
          description={item.description && <MenuText text={item.description} lang={lang} />}
          price={prices.map((p) => (p.note ? `${p.text} ${menuText(p.note, lang)}` : p.text)).join(" · ")}
          enlargeLabel={dict.menuPage.enlargePhoto}
          closeLabel={dict.menuPage.closePhoto}
          className="size-16 self-start rounded-xl sm:size-20 lg:order-1 lg:size-[9.35rem] lg:self-center"
        >
          <picture className="block size-full">
            {photo.avif && <source type="image/avif" srcSet={photo.avif} sizes={CARTE_SIZES} />}
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes={photo.srcSet && CARTE_SIZES}
              alt=""
              width={480}
              height={480}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transition-none"
            />
          </picture>
        </MenuPhoto>
      )}
    </li>
  );
}
