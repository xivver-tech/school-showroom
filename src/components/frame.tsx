import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { LANGS, useI18n } from "@/lib/i18n";

const PATHS = ["/", "/bench", "/echo", "/fridge", "/quiet", "/swap", "/commute", "/lattice"] as const;

export function Frame({
  kicker,
  title,
  blurb,
  children,
}: {
  kicker: string;
  title: string;
  blurb: string;
  children: ReactNode;
}) {
  const { t, lang, setLang } = useI18n();
  const labels = [t.nav.home, t.nav.bench, t.nav.echo, t.nav.fridge, t.nav.quiet, t.nav.swap, t.nav.cast, t.nav.lattice];
  return (
    <div className="min-h-dvh bg-bg text-fg">
      <header className="border-b border-fg">
        <div className="mx-auto flex max-w-3xl items-end justify-between gap-4 px-4 pt-4">
          <Link to="/" className="font-display text-2xl leading-none tracking-[-0.03em]">
            Desk
          </Link>
          <div className="flex gap-1 pb-1">
            {LANGS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLang(item.id)}
                className={`h-8 px-2 text-[12px] ${lang === item.id ? "text-accent underline decoration-2 underline-offset-4" : "text-muted"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <nav className="mx-auto flex max-w-3xl gap-4 overflow-x-auto px-4 py-2">
          {PATHS.map((to, i) => (
            <Link
              key={to}
              to={to}
              className="shrink-0 text-[13px] text-muted"
              activeOptions={{ exact: true }}
              activeProps={{ className: "shrink-0 text-[13px] text-fg underline decoration-accent decoration-2 underline-offset-4" }}
            >
              {labels[i]}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-[12px] tracking-[0.14em] text-accent uppercase">{kicker}</p>
        <h1 className="mt-1 font-display text-[2.6rem] leading-[1.05] tracking-[-0.03em] text-balance">{title}</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-6 text-muted text-pretty">{blurb}</p>
        <div className="rule mt-6" />
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`border border-fg/15 bg-surface p-4 ${className}`}>{children}</section>;
}

export const fieldClass =
  "h-11 w-full border border-fg/20 bg-surface px-3 text-base text-fg outline-none placeholder:text-faint focus:border-accent";

export const buttonClass =
  "h-11 bg-fg px-4 text-sm font-bold text-bg transition-transform duration-150 ease-out hover:bg-accent active:scale-[0.96] disabled:opacity-50";
