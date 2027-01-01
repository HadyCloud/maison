import { Emphasis } from "./Emphasis";

/** Green band with the page's title, under the top bar. */
export function TitleBand({ title }: { title: string }) {
  return (
    <header className="theme-forest bg-surface pt-[calc(var(--header-h)+clamp(1.5rem,4vh,2.5rem))] pb-12 md:pb-14">
      <div className="container-x mx-auto max-w-[calc(83rem+2*var(--gutter))] md:text-center">
        <h1 className="display text-display text-fg">
          <span className="block overflow-hidden pb-[0.08em]">
            <span className="rise [animation-delay:120ms]">
              <Emphasis text={title} />
            </span>
          </span>
        </h1>
      </div>
    </header>
  );
}
