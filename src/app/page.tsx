import { ArrowRight, Compass, Lock, Settings } from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { WeekBoard } from "@/components/week-board";
import { week, weekPlan } from "@/data/planning";
import { getAccessState } from "@/lib/auth/access";

export default async function Home() {
  const access = await getAccessState();

  return (
    <main className="h-screen overflow-hidden bg-[#f6f7f8] text-slate-950 dark:bg-neutral-950 dark:text-neutral-50">
      <div className="flex h-full w-full flex-col gap-3 px-3 py-3 sm:px-4">
        <header className="flex shrink-0 flex-col gap-3 border-b border-slate-200 pb-3 dark:border-neutral-800 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-lg bg-slate-950 text-white dark:bg-neutral-100 dark:text-neutral-950">
              <Compass className="size-4" aria-hidden />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-neutral-400">
                Long Horizon
              </p>
              <h1 className="text-xl font-semibold tracking-normal text-slate-950 dark:text-neutral-50">
                Weekly Compass
              </h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <AccessBadge
              mode={access.mode}
              label={"label" in access ? access.label : undefined}
            />
            <ThemeToggle />
            <Button variant="outline" size="sm">
              <Settings className="size-4" aria-hidden />
              Settings
            </Button>
            <Button size="sm">
              Plan next week
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </div>
        </header>

        {access.mode === "blocked" ? (
          <section className="shrink-0 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-200">
            This signed-in account is not on the Long Horizon allow list.
          </section>
        ) : null}

        <WeekBoard days={weekPlan} week={week} />
      </div>
    </main>
  );
}

function AccessBadge({ mode, label }: { mode: string; label?: string }) {
  const text =
    mode === "unconfigured"
      ? "Local setup"
      : mode === "signed-out"
        ? "Signed out"
        : mode === "blocked"
          ? "Blocked"
          : label ?? "Private";

  return (
    <div className="flex h-8 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 text-sm text-slate-600 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300">
      <Lock className="size-4" aria-hidden />
      <span>{text}</span>
    </div>
  );
}
