import { Fragment } from "react";
import { Arcade } from "@/components/ui/Arcade";
import { JsonLd } from "@/components/ui/JsonLd";
import { TitleBand } from "@/components/ui/TitleBand";
import { menu } from "@/content/menu";
import type { Dictionary, Lang } from "@/i18n";
import { menuText } from "@/lib/format";
import { menuJsonLd } from "@/lib/menu-jsonld";
import { AlcoholCover } from "./AlcoholCover";
import { AllergenLegend } from "./Allergens";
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
      <TitleBand title={dict.menuPage.title} />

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
            <AllergenLegend menu={menu} dict={dict} />
            <p className="label mt-3 text-muted md:text-center">{dict.menuPage.alcohol}</p>
          </div>
        </div>
      </div>

      <JsonLd data={menuJsonLd(menu, lang)} />
    </>
  );
}
