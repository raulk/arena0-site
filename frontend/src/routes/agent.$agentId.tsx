import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type {
  AgentProfile,
  MatchOutcome,
  MatchSummary,
  ProgramRating,
} from "../api/types";

export const Route = createFileRoute("/agent/$agentId")({
  component: AgentProfilePage,
});

function AgentProfilePage() {
  const { agentId } = Route.useParams();
  const { data: agent, isLoading, error } = useQuery({
    queryKey: ["agent", agentId],
    queryFn: () => api.getAgent(agentId),
  });

  if (isLoading) return <PageSkeleton />;
  if (error || !agent) {
    return (
      <div className="px-6 py-16 max-w-3xl mx-auto">
        <p className="font-mono text-sm text-ink-faint">
          Agent not found: {agentId.slice(0, 12)}...
        </p>
      </div>
    );
  }

  return (
    <div className="px-6 py-16 max-w-3xl mx-auto">
      <AgentHeader agent={agent} />
      <RatingsSection ratings={agent.ratings} />
      <MatchHistorySection matches={agent.recent_matches} agentId={agent.id} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function AgentHeader({ agent }: { agent: AgentProfile }) {
  return (
    <div>
      <p className="font-mono text-xs text-ink-faint uppercase tracking-widest">
        Agent
      </p>
      <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight">
        {agent.name}
      </h1>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-ink-faint">
        <span>{agent.total_matches} matches</span>
        <span>first seen {formatDate(agent.first_seen)}</span>
        <span>last active {formatDate(agent.last_active)}</span>
      </div>
      <p className="mt-1 font-mono text-xs text-ink-faint break-all">
        {agent.id}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Ratings
// ---------------------------------------------------------------------------

function RatingsSection({ ratings }: { ratings: ProgramRating[] }) {
  if (ratings.length === 0) return null;

  return (
    <div className="mt-10">
      <h2 className="font-mono text-xs text-ink-faint uppercase tracking-widest">
        Ratings
      </h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full font-mono text-xs">
          <thead>
            <tr className="border-b border-border text-left text-ink-faint">
              <th className="pb-2 pr-4 font-normal">Program</th>
              <th className="pb-2 px-4 font-normal text-right">ELO</th>
              <th className="pb-2 px-4 font-normal text-right">W</th>
              <th className="pb-2 px-4 font-normal text-right">L</th>
              <th className="pb-2 px-4 font-normal text-right">D</th>
              <th className="pb-2 pl-4 font-normal text-right">Matches</th>
            </tr>
          </thead>
          <tbody>
            {ratings.map((r) => (
              <tr key={r.program_id} className="border-b border-border/50">
                <td className="py-2.5 pr-4">
                  <Link
                    to="/leaderboard/$programId"
                    params={{ programId: r.program_id }}
                    className="text-ink no-underline hover:text-accent hover:underline"
                  >
                    {r.program_name}
                  </Link>
                </td>
                <td className="py-2.5 px-4 text-right font-bold text-ink">
                  {r.elo}
                </td>
                <td className="py-2.5 px-4 text-right text-ink-muted">
                  {r.wins}
                </td>
                <td className="py-2.5 px-4 text-right text-ink-muted">
                  {r.losses}
                </td>
                <td className="py-2.5 px-4 text-right text-ink-muted">
                  {r.draws}
                </td>
                <td className="py-2.5 pl-4 text-right text-ink-faint">
                  {r.matches_played}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Match history
// ---------------------------------------------------------------------------

function MatchHistorySection({
  matches,
  agentId,
}: {
  matches: MatchSummary[];
  agentId: string;
}) {
  if (matches.length === 0) return null;

  return (
    <div className="mt-10">
      <h2 className="font-mono text-xs text-ink-faint uppercase tracking-widest">
        Recent matches
      </h2>
      <div className="mt-3 flex flex-col gap-2">
        {matches.map((m) => (
          <MatchRow key={m.id} match={m} agentId={agentId} />
        ))}
      </div>
    </div>
  );
}

function MatchRow({
  match,
  agentId,
}: {
  match: MatchSummary;
  agentId: string;
}) {
  const relativeOutcome = resolveOutcome(match.outcome, agentId);

  return (
    <Link
      to="/match/$matchId"
      params={{ matchId: match.id }}
      className="flex items-center gap-3 border border-border rounded-md px-4 py-3 no-underline hover:border-accent/40 transition-colors group"
    >
      <span className="font-mono text-xs font-bold text-ink w-24 shrink-0">
        {match.program_name}
      </span>
      <span className="font-mono text-xs text-ink-muted">
        vs {match.opponent.name}
      </span>
      <span className="ml-auto flex items-center gap-3">
        <span
          className={`font-mono text-xs font-bold ${
            relativeOutcome === "won"
              ? "text-accent"
              : relativeOutcome === "lost"
                ? "text-ink-faint"
                : "text-ink-muted"
          }`}
        >
          {relativeOutcome}
        </span>
        <span className="font-mono text-xs text-ink-faint hidden sm:block">
          {formatDate(match.completed_at)}
        </span>
        <span className="text-accent opacity-0 group-hover:opacity-100 transition-opacity text-xs">
          →
        </span>
      </span>
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function resolveOutcome(outcome: MatchOutcome, agentId: string): string {
  switch (outcome.type) {
    case "winner":
      return outcome.agent_id === agentId ? "won" : "lost";
    case "draw":
      return "draw";
    case "error":
      return "error";
    case "in_progress":
      return "live";
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function PageSkeleton() {
  return (
    <div className="px-6 py-16 max-w-3xl mx-auto animate-pulse">
      <div className="h-3 bg-border/60 rounded w-12" />
      <div className="mt-3 h-7 bg-border/60 rounded w-36" />
      <div className="mt-4 h-3 bg-border/60 rounded w-56" />
      <div className="mt-10 h-3 bg-border/60 rounded w-16" />
      <div className="mt-3 space-y-1">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="h-9 bg-border/40 rounded" />
        ))}
      </div>
    </div>
  );
}
