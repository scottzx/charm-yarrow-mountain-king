import { Button } from "@/components/ui/button";
import { QUALITY } from "@/tea/patterns";
import type { TeaResult } from "@/tea/types";

type Props = {
  result: TeaResult;
  saving: boolean;
  saved: boolean;
  onAgain: () => void;
  onSave: () => void;
  onGallery: () => void;
};

export function RevealOverlay({
  result,
  saving,
  saved,
  onAgain,
  onSave,
  onGallery,
}: Props) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center bg-linear-to-t from-ink via-ink/80 to-transparent px-6 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-16">
      <div className="stagger-in pointer-events-auto flex w-full max-w-sm flex-col items-center text-center">
        <p className="font-display text-[0.65rem] tracking-[0.42em] text-paper-dim">
          {QUALITY[result.quality].label}
        </p>
        <h2 className="mt-1 font-display text-xl font-medium tracking-[0.28em] text-paper">
          {result.title}
        </h2>
        <p className="mt-2 font-display text-xs leading-7 tracking-widest text-paper-dim">
          {result.verses[0]}
          <br />
          {result.verses[1]}
        </p>
        <div
          className="seal-mark mt-3 grid size-10 place-items-center border border-cinnabar text-cinnabar"
          aria-hidden
        >
          <span className="font-display text-[0.6rem] leading-3 tracking-widest">
            点
            <br />
            茶
          </span>
        </div>
        <div className="mt-4 flex w-full gap-3">
          <Button variant="ghost" className="flex-1" onClick={onAgain}>
            再点一盏
          </Button>
          <Button className="flex-1" onClick={onSave} disabled={saving}>
            {saved ? "已收藏" : saving ? "生成中" : "收藏茶图"}
          </Button>
        </div>
        <Button variant="text" size="sm" className="mt-1" onClick={onGallery}>
          茶谱
        </Button>
      </div>
    </div>
  );
}
