import { TransitionLink } from "@/components/motion/TransitionLink";
import { Arcade } from "@/components/ui/Arcade";
import { Logo } from "@/components/ui/Logo";
import { type Dictionary, routes } from "@/i18n";

/** Slim footer: logo, sister venue, and a small link to the legal page. */
export function Footer({ dict }: { dict: Dictionary }) {
  const f = dict.footer;
  return (
    <footer className="theme-wood wood-grain relative bg-surface text-fg">
      <Arcade className="text-wood-dark" />
      <div className="container-x py-8 md:py-12">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <TransitionLink href={routes.home} aria-label={dict.a11y.home} className="text-fg">
            <Logo className="w-[260px]" />
          </TransitionLink>
        </div>

        <p className="mt-5 text-muted text-sm">{f.sister}</p>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 border-rule border-t pt-4 text-muted text-xs">
          <p>© {new Date().getFullYear()} Maison L</p>
          <TransitionLink
            href={routes.legal}
            className="-my-3 py-3 underline decoration-rule underline-offset-4 transition-colors duration-500 hover:text-fg"
          >
            {dict.legal.link}
          </TransitionLink>
        </div>
      </div>
    </footer>
  );
}
