import type { ReactNode } from "react";
import type { Text } from "@/content/menu-schema";
import type { Lang } from "@/i18n";
import { menuText } from "@/lib/format";

/**
 * A text of the carte in the language of the page. A dish just added or changed by the restaurateur has no
 * translation yet: the French shows instead, marked as such for screen readers and for the right-to-left page.
 * `children`: the same text with its own markup.
 */
export function MenuText({ text, lang, children }: { text: Text; lang: Lang; children?: ReactNode }) {
  const shown = children ?? menuText(text, lang);
  if (text[lang]) return shown;
  return (
    <span lang="fr" dir="ltr">
      {shown}
    </span>
  );
}
