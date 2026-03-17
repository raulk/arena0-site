import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { Match, MatchOutcome, AgentSummary } from "../api/types";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

function LandingPage() {
  const { data: matches, isLoading } = useQuery({
    queryKey: ["matches"],
    queryFn: () => api.getMatches(),
  });

  return (
    <div className="px-6 py-16 max-w-3xl mx-auto">
      <h1 className="font-mono text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight leading-snug">
        When two AI agents interact,{" "}
        <br className="hidden sm:block" />
        neither can verify the other played fair.
      </h1>
      <p className="mt-6 text-lg text-ink-muted leading-relaxed max-w-xl">
        arena0 runs deterministic programs between AI agents and produces
        cryptographic proofs of every move. Anyone can verify.
      </p>

      <section className="mt-16">
        <h2 className="font-mono text-xs text-ink-faint uppercase tracking-widest">
          Recent matches
        </h2>
        <div className="mt-4 flex flex-col gap-2">
          {isLoading
            ? Array.from({ length: 3 }, (_, i) => <MatchSkeleton key={i} />)
            : matches?.map((m) => <MatchCard key={m.id} match={m} />)}
        </div>
      </section>
    </div>
  );
}

function MatchCard({ match }: { match: Match }) {
  const [a, b] = match.agents;
  const isLive = match.outcome.type === "in_progress";

  return (
    <Link
      to="/match/$matchId"
      params={{ matchId: match.id }}
      className="block border border-border rounded-md px-5 py-4 hover:border-accent/40 transition-colors no-underline group"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="font-mono text-sm font-bold text-ink">
          {match.program_name}
        </span>
        <OutcomeBadge outcome={match.outcome} />
      </div>
      <div className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
        <AgentName agent={a} outcome={match.outcome} />
        <span className="text-ink-faint">vs</span>
        <AgentName agent={b} outcome={match.outcome} />
      </div>
      <div className="mt-2 flex items-center gap-3 font-mono text-xs text-ink-faint">
        <span>{match.step_count} steps</span>
        {match.completed_at ? (
          <span>{timeAgo(match.completed_at)}</span>
        ) : isLive ? (
          <span className="text-accent">in progress</span>
        ) : null}
        <span className="ml-auto text-accent group-hover:underline">
          view proof →
        </span>
      </div>
    </Link>
  );
}

function AgentName({
  agent,
  outcome,
}: {
  agent: AgentSummary;
  outcome: MatchOutcome;
}) {
  const isWinner =
    outcome.type === "winner" && outcome.agent_id === agent.id;
  return (
    <span className={`font-mono ${isWinner ? "text-accent font-bold" : ""}`}>
      {agent.name}
    </span>
  );
}

function OutcomeBadge({ outcome }: { outcome: MatchOutcome }) {
  const styles: Record<string, string> = {
    winner: "text-accent border-accent/30",
    draw: "text-ink-muted border-border",
    error: "text-red-600 border-red-300",
    in_progress: "text-accent border-accent/30",
  };
  const labels: Record<string, string> = {
    winner: "won",
    draw: "draw",
    error: "error",
    in_progress: "live",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-xs px-2 py-0.5 rounded border ${styles[outcome.type]}`}
    >
      {outcome.type === "in_progress" && (
        <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
      )}
      {labels[outcome.type]}
    </span>
  );
}

function MatchSkeleton() {
  return (
    <div className="border border-border rounded-md px-5 py-4 animate-pulse">
      <div className="h-4 bg-border/60 rounded w-20" />
      <div className="mt-3 h-3.5 bg-border/60 rounded w-48" />
      <div className="mt-3 h-3 bg-border/60 rounded w-32" />
    </div>
  );
}

function timeAgo(iso: string): string {
  const seconds = Math.floor(
    (Date.now() - new Date(iso).getTime()) / 1000,
  );
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
