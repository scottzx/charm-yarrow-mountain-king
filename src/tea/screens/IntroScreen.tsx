import { Button } from "@/components/ui/button";

type Props = {
  onStart: () => void;
  onGallery: () => void;
  onLore: () => void;
};

export function IntroScreen({ onStart, onGallery, onLore }: Props) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-between px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3.5rem,env(safe-area-inset-top))]">
      <div className="stagger-in flex flex-1 flex-col items-center justify-center text-center">
        <p className="mb-5 font-display text-xs tracking-[0.55em] text-paper-dim">
          宋 · 点茶
        </p>
        <h1 className="font-display text-3xl font-medium tracking-[0.42em] text-paper">
          点茶
        </h1>
        <p className="mt-4 font-display text-sm tracking-[0.72em] text-paper-dim">
          茶百戏
        </p>
        <div className="mt-10 h-px w-10 bg-border-strong" />
        <p className="mt-10 max-w-[16rem] font-display text-sm leading-loose tracking-widest text-paper-dim">
          宋人点茶，以筅击拂
          <br />
          沫饽生花，碗中作画
        </p>
      </div>

      <div className="stagger-in flex w-full max-w-xs flex-col items-center gap-4 pb-4">
        <Button size="lg" className="w-full" onClick={onStart}>
          入席
        </Button>
        <div className="flex w-full items-center justify-between px-2">
          <Button variant="text" size="sm" className="text-paper-dim" onClick={onLore}>
            茶事
          </Button>
          <Button variant="text" size="sm" className="text-paper-dim" onClick={onGallery}>
            茶谱
          </Button>
        </div>
      </div>
    </div>
  );
}
