import { createFileRoute, Link } from "@tanstack/react-router";
import { Frame } from "@/components/frame";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({ component: Home });

const PATHS = ["/bench", "/echo", "/fridge", "/quiet", "/swap", "/commute", "/lattice"] as const;

function Home() {
  const { t } = useI18n();
  return (
    <Frame kicker={t.home.kicker} title={t.home.title} blurb={t.home.blurb}>
      <ol>
        {t.home.apps.map((app, i) => (
          <li key={PATHS[i]} className="border-b border-fg/15">
            <Link to={PATHS[i]} className="flex items-baseline gap-4 py-4 hover:text-accent">
              <span className="w-8 font-display text-xl text-faint tabular-nums">0{i + 1}</span>
              <span>
                <span className="block font-display text-2xl leading-tight">{app[0]}</span>
                <span className="mt-0.5 block text-sm text-muted">{app[1]}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </Frame>
  );
}
