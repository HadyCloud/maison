/** Opens the second part of the menu, like the green cover before the alcoholic drinks in the printed one. */
export function AlcoholCover({ title }: { title: string }) {
  return (
    <div
      data-testid="alcohol-cover"
      className="theme-forest container-x mt-16 flex flex-col items-center justify-center gap-8 bg-surface py-20 text-center text-[#ddd9bb] md:mt-24 md:py-28"
    >
      <img src="/brand/leaves.svg" alt="" width={72} height={92} className="h-24 w-auto md:h-28" />
      <h2 className="display max-w-[14ch] text-headline uppercase leading-[1.15] tracking-[0.08em] rtl:tracking-normal">
        {title}
      </h2>
    </div>
  );
}
