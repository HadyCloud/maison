import { LegalPage } from "@/components/sections/legal/LegalPage";
import { getDictionary, type Lang } from "@/i18n";
import { getLang } from "@/lib/lang";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const dict = getDictionary(await getLang());
  return pageMetadata({
    lang: dict.lang as Lang,
    route: "legal",
    title: dict.legal.metaTitle,
    description: dict.legal.metaDescription,
  });
}

export default async function Page() {
  return <LegalPage dict={getDictionary(await getLang())} />;
}
