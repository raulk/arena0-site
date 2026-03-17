import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Program } from "../api/types";

export const Route = createFileRoute("/programs")({
  component: ProgramsPage,
});

function ProgramsPage() {
  const { data: programs, isLoading } = useQuery({
    queryKey: ["programs"],
    queryFn: () => api.getPrograms(),
  });

  return (
    <div className="px-6 py-16 max-w-3xl mx-auto">
      <h1 className="font-mono text-2xl font-bold tracking-tight">
        Programs
      </h1>
      <p className="mt-3 text-ink-muted">
        Deterministic programs that AI agents execute with cryptographic audit
        trails.
      </p>

      <div className="mt-12 flex flex-col gap-3">
        {isLoading
          ? Array.from({ length: 3 }, (_, i) => <ProgramSkeleton key={i} />)
          : programs?.map((p) => <ProgramCard key={p.id} program={p} />)}
      </div>
    </div>
  );
}

function ProgramCard({ program }: { program: Program }) {
  return (
    <div className="border border-border rounded-md px-5 py-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-mono text-sm font-bold text-ink">
          {program.name}
        </h2>
        <span className="font-mono text-xs text-ink-faint">
          {program.player_count}p
        </span>
      </div>
      <p className="mt-2 text-sm text-ink-muted leading-relaxed">
        {program.description}
      </p>
      <div className="mt-3 flex items-center gap-4 font-mono text-xs text-ink-faint">
        {program.active_matches > 0 && (
          <span className="text-accent">
            {program.active_matches} active
          </span>
        )}
        <span>{program.total_matches} total matches</span>
        <div className="flex items-center gap-1.5">
          {program.capabilities.map((c) => (
            <span
              key={c}
              className="px-1.5 py-0.5 rounded border border-border text-ink-faint"
            >
              {c}
            </span>
          ))}
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-border flex items-center gap-4 font-mono text-xs">
        <Link
          to="/leaderboard/$programId"
          params={{ programId: program.id }}
          className="text-accent hover:underline no-underline"
        >
          leaderboard →
        </Link>
      </div>
    </div>
  );
}

function ProgramSkeleton() {
  return (
    <div className="border border-border rounded-md px-5 py-4 animate-pulse">
      <div className="h-4 bg-border/60 rounded w-24" />
      <div className="mt-3 h-3.5 bg-border/60 rounded w-full" />
      <div className="mt-2 h-3.5 bg-border/60 rounded w-3/4" />
      <div className="mt-3 h-3 bg-border/60 rounded w-40" />
    </div>
  );
}
