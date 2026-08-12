import { createFileRoute } from "@tanstack/react-router";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({ component: Login });

function Login() {
  return (
    <main className="grid min-h-dvh place-items-center bg-ink px-6 text-paper">
      <div className="w-full max-w-sm space-y-6 text-center">
        <h1 className="font-display text-2xl tracking-[0.4em]">入席</h1>
        <p className="font-display text-sm tracking-widest text-muted">登录后可在多处同看茶谱</p>
        {authEnabled ? (
          <div className="space-y-3">
            {GROK_PROVIDERS.map((p) => (
              <Button
                key={p.providerId}
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => signIn(p.providerId, { callbackURL: "/" })}
              >
                使用 {p.label} 继续
              </Button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">登录暂未开启</p>
        )}
        <a href="/" className="inline-block text-xs tracking-[0.3em] text-muted hover:text-paper">
          返回点茶
        </a>
      </div>
    </main>
  );
}
