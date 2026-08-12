import { Button } from "@/components/ui/button";

type Props = {
  onBack: () => void;
};

export function LoreScreen({ onBack }: Props) {
  return (
    <div className="flex min-h-dvh flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
      <header className="mb-8 flex items-center justify-between">
        <Button variant="text" size="sm" onClick={onBack}>
          返回
        </Button>
        <h1 className="font-display text-base tracking-[0.4em] text-paper">茶事</h1>
        <span className="w-14" />
      </header>

      <article className="mx-auto max-w-sm flex-1 font-display text-sm leading-8 tracking-wider text-paper-dim">
        <p>点茶兴于晚唐，盛于两宋。</p>
        <p className="mt-5">
          将茶研为细末，注汤击拂。沫饽如雪，乳花如云。善点者可于茶面作画，谓之茶百戏，又称分茶、水丹青。
        </p>
        <p className="mt-5">
          建盏尚黑，以衬雪乳。兔毫、油滴，皆为点茶而生。
        </p>
        <p className="mt-5">
          以指作筅。顺时针击拂，待沫饽生起，松手观花。手法不同，碗中之画亦不同。
        </p>
        <p className="mt-10 text-center text-xs tracking-[0.35em] text-muted">
          此器可作静态页挂载分享
        </p>
      </article>
    </div>
  );
}
