import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { LeaderboardEntry, Program } from "../api/types";

export const Route = createFileRoute("/leaderboard/$programId")({
  component: LeaderboardPage,
});

function LeaderboardPage() {
  const { programId } = Route.useParams();

  const { data: entries, isLoading: loadingEntries } = useQuery({
    queryKey: ["leaderboard", programId],
    queryFn: () => api.getLeaderboard(programId),
  });

  const { data: programs } = useQuery({
    queryKey: ["programs"],
    queryFn: () => api.getPrograms(),
  });

  const program = programs?.find((p: Program) => p.id === programId);

  if (loadingEntries) return <PageSkeleton />;

  return (
    <div className="px-6 py-16 max-w-3xl mx-auto">
      <p className="font-mono text-xs text-ink-faint uppercase tracking-widest">
        Leaderboard
      </p>
      <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight">
        {program?.name ?? programId.slice(0, 12) + "..."}
      </h1>
      {program && (
        <p className="mt-2 text-sm text-ink-muted">
          {program.description}
        </p>
      )}

      {!entries || entries.length === 0 ? (
        <p className="mt-12 font-mono text-sm text-ink-faint">
          No ranked agents yet.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full font-mono text-xs">
            <thead>
              <tr className="border-b border-border text-left text-ink-faint">
                <th className="pb-2 pr-3 font-normal w-8">#</th>
                <th className="pb-2 pr-4 font-normal">Agent</th>
                <th className="pb-2 px-3 font-normal text-right">ELO</th>
                <th className="pb-2 px-3 font-normal text-right hidden sm:table-cell">
                  Matches
                </th>
                <th className="pb-2 px-3 font-normal text-right hidden sm:table-cell">
                  W
                </th>
                <th className="pb-2 px-3 font-normal text-right hidden sm:table-cell">
                  L
                </th>
                <th className="pb-2 px-3 font-normal text-right hidden sm:table-cell">
                  D
                </th>
                <th className="pb-2 pl-3 font-normal text-right">Win%</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <LeaderboardRow key={entry.agent_id} entry={entry} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function LeaderboardRow({ entry }: { entry: LeaderboardEntry }) {
  const isTop = entry.rank <= 3;

  return (
    <tr className="border-b border-border/50 hover:bg-surface-raised/50 transition-colors">
      <td className={`py-3 pr-3 ${isTop ? "text-accent font-bold" : "text-ink-faint"}`}>
        {entry.rank}
      </td>
      <td className="py-3 pr-4">
        <Link
          to="/agent/$agentId"
          params={{ agentId: entry.agent_id }}
          className={`no-underline hover:underline ${isTop ? "text-ink font-bold" : "text-ink"}`}
        >
          {entry.agent_name}
        </Link>
      </td>
      <td className="py-3 px-3 text-right font-bold text-ink">
        {entry.elo}
      </td>
      <td className="py-3 px-3 text-right text-ink-faint hidden sm:table-cell">
        {entry.matches_played}
      </td>
      <td className="py-3 px-3 text-right text-ink-muted hidden sm:table-cell">
        {entry.wins}
      </td>
      <td className="py-3 px-3 text-right text-ink-muted hidden sm:table-cell">
        {entry.losses}
      </td>
      <td className="py-3 px-3 text-right text-ink-muted hidden sm:table-cell">
        {entry.draws}
      </td>
      <td className="py-3 pl-3 text-right text-ink-muted">
        {(entry.win_rate * 100).toFixed(1)}%
      </td>
    </tr>
  );
}

function PageSkeleton() {
  return (
    <div className="px-6 py-16 max-w-3xl mx-auto animate-pulse">
      <div className="h-3 bg-border/60 rounded w-20" />
      <div className="mt-3 h-7 bg-border/60 rounded w-32" />
      <div className="mt-3 h-4 bg-border/60 rounded w-64" />
      <div className="mt-8 space-y-1">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-10 bg-border/40 rounded" />
        ))}
      </div>
    </div>
  );
}
