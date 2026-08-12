import { Button } from "@/components/ui/button";
import type { TeaResult } from "@/tea/types";

type Props = {
  items: TeaResult[];
  onBack: () => void;
  onOpen: (item: TeaResult) => void;
};

export function GalleryScreen({ items, onBack, onOpen }: Props) {
  return (
    <div className="flex min-h-dvh flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]">
      <header className="mb-6 flex items-center justify-between">
        <Button variant="text" size="sm" onClick={onBack}>
          返回
        </Button>
        <h1 className="font-display text-base tracking-[0.4em] text-paper">茶谱</h1>
        <span className="w-14" />
      </header>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="font-display text-sm tracking-widest text-muted">
            尚未留存一盏
          </p>
          <p className="mt-3 max-w-[14rem] text-xs leading-6 text-muted/80">
            点成之后，收藏茶图，便会记在这里
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onOpen(item)}
                className="group flex w-full flex-col items-center gap-2"
              >
                <span className="aspect-square w-full overflow-hidden rounded-full border border-border bg-ink-soft">
                  <img
                    src={item.thumb}
                    alt={item.title}
                    className="size-full object-cover transition-transform duration-300 group-active:scale-[0.98]"
                  />
                </span>
                <span className="font-display text-sm tracking-widest text-paper-dim">
                  {item.title}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
