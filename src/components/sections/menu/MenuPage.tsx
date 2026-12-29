import { Fragment } from "react";
import { Arcade } from "@/components/ui/Arcade";
import { Emphasis } from "@/components/ui/Emphasis";
import { JsonLd } from "@/components/ui/JsonLd";
import { menu } from "@/content/menu";
import type { Dictionary, Lang } from "@/i18n";
import { menuText } from "@/lib/format";
import { menuJsonLd } from "@/lib/menu-jsonld";
import { AlcoholCover } from "./AlcoholCover";
import { MenuSection } from "./MenuSection";
import { MenuTabs } from "./MenuTabs";

export function MenuPage({ dict }: { dict: Dictionary }) {
  const lang = dict.lang as Lang;
  const firstAlcohol = menu.categories.find((c) => c.site.alcohol)?.id;
  const tabs = menu.categories.map((c) => ({
    id: c.id,
    title: menuText(c.name, lang),
    newPart: c.id === firstAlcohol,
  }));

  return (
    <>
      <header className="theme-forest bg-surface pt-[calc(var(--header-h)+clamp(1.5rem,4vh,2.5rem))] pb-12 md:pb-14">
        <div className="container-x mx-auto max-w-[calc(83rem+2*var(--gutter))] md:text-center">
          <h1 className="display text-display text-fg">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="rise [animation-delay:120ms]">
                <Emphasis text={dict.menuPage.title} />
              </span>
            </span>
          </h1>
        </div>
      </header>

      <div className="theme-paper relative bg-surface pb-24">
        <Arcade className="text-paper" />
        <MenuTabs tabs={tabs} label={dict.a11y.categories} />
        <div id="menu-list">
          {menu.categories.map((c) => (
            <Fragment key={c.id}>
              {c.id === firstAlcohol && <AlcoholCover title={dict.menuPage.alcoholTitle} />}
              <MenuSection category={c} dict={dict} />
            </Fragment>
          ))}
          <div className="container-x mx-auto max-w-[calc(83rem+2*var(--gutter))]">
            <p id="allergenes" className="label mt-12 text-muted md:text-center">
              {dict.menuPage.allergens}
            </p>
            <p className="label mt-3 text-muted md:text-center">{dict.menuPage.alcohol}</p>
          </div>
        </div>
      </div>

      <JsonLd data={menuJsonLd(menu, lang)} />
    </>
  );
}
