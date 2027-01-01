import type { ReactNode } from "react";
import { TitleBand } from "@/components/ui/TitleBand";
import { site, telHref } from "@/config/site";
import type { Dictionary } from "@/i18n";

const linkClass = "underline decoration-accent underline-offset-4 hover:text-accent";

/** A topic: its name on the left (above on phones), its text on the right. */
function Topic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-rule border-b py-6 last:border-b-0 md:grid md:grid-cols-[15rem_minmax(0,1fr)] md:gap-8 md:py-8">
      <h2 className="label mb-3 text-accent md:mt-1.5 md:mb-0">{title}</h2>
      <div className="space-y-2 leading-relaxed">{children}</div>
    </section>
  );
}

/** "Siège : 324 rue…". The value keeps its own left-to-right order in Arabic. */
function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p>
      <span className="text-muted">{label}</span> <span dir="ltr">{children}</span>
    </p>
  );
}

/** What French law asks a company's website to show (LCEN, art. 1-1 and 19). Facts: `site.legal`. */
export function LegalPage({ dict }: { dict: Dictionary }) {
  const t = dict.legal;
  const { legal } = site;
  return (
    <>
      <TitleBand title={t.title} />
      <div className="theme-paper bg-surface pt-4 pb-24">
        <div className="container-x mx-auto max-w-[calc(56rem+2*var(--gutter))]">
          <Topic title={t.publisher}>
            <p>
              <span dir="ltr">
                <strong>{legal.company}</strong>, {legal.form}
              </span>{" "}
              {t.capital} <span dir="ltr">{legal.capital}</span>
              {t.runs}
            </p>
            <Fact label={t.tradeName}>{site.legalTradeName}</Fact>
            <Fact label={t.office}>{legal.registeredOffice}</Fact>
            <Fact label={t.registration}>{legal.rcs}</Fact>
            <Fact label={t.vat}>{legal.vat}</Fact>
            <Fact label={t.phone}>
              <a href={telHref()} className={linkClass}>
                {site.phone.primary.display}
              </a>
            </Fact>
            <Fact label={t.email}>
              <a href={`mailto:${site.email}`} className={`${linkClass} wrap-anywhere`}>
                {site.email}
              </a>
            </Fact>
          </Topic>

          <Topic title={t.director}>
            <p dir="ltr" className="rtl:text-right">
              {legal.publisher}
            </p>
          </Topic>

          <Topic title={t.host}>
            <p dir="ltr" className="rtl:text-right">
              {legal.host.name}
              <br />
              {legal.host.address}
              <br />
              {legal.host.phone}
              <br />
              <a href={legal.host.url} className={linkClass}>
                {legal.host.url.replace("https://", "")}
              </a>
            </p>
          </Topic>

          <Topic title={t.data}>
            <p>
              {t.booking}{" "}
              <a href={`${site.reservations.url}/confidentialite`} hrefLang="fr" className={linkClass}>
                {t.policy}
              </a>
              .
            </p>
            <p>{t.map}</p>
          </Topic>

          <Topic title={t.cookies}>
            <p>{t.cookiesText}</p>
          </Topic>
        </div>
      </div>
    </>
  );
}
