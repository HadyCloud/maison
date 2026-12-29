import { Arcade } from "@/components/ui/Arcade";
import { MenuText } from "@/components/ui/MenuText";
import type { MenuCategory } from "@/content/menu-schema";
import type { Dictionary, Lang } from "@/i18n";
import { MenuItemRow } from "./MenuItemRow";

/** A category: a full-width creamy-green band with the arcade edge, then its dishes in a centred column. */
export function MenuSection({ category, dict }: { category: MenuCategory; dict: Dictionary }) {
  const lang = dict.lang as Lang;
  return (
    <section
      id={category.id}
      aria-labelledby={`${category.id}-title`}
      className="scroll-mt-40 pt-12 first:pt-8 md:pt-16 md:first:pt-12"
    >
      <header className="relative bg-[#c3b57f] text-[#2b3416]">
        <Arcade className="text-[#c3b57f]" />
        <div className="container-x mx-auto max-w-[calc(83rem+2*var(--gutter))] py-4 md:py-5 md:text-center">
          <h2 id={`${category.id}-title`} className="display text-title">
            <MenuText text={category.name} lang={lang} />
          </h2>
        </div>
      </header>
      <div className="container-x mx-auto max-w-[calc(83rem+2*var(--gutter))]">
        <ul className="lg:grid lg:grid-cols-2 lg:gap-5 lg:py-8">
          {category.items.map((item) => (
            <MenuItemRow key={item.id} item={item} dict={dict} compact={!category.photos} />
          ))}
        </ul>
      </div>
    </section>
  );
}
