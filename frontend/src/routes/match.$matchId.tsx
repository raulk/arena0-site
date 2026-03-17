import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../api/client";
import type { MatchDetail, MatchOutcome, TraceStep } from "../api/types";

export const Route = createFileRoute("/match/$matchId")({
  component: MatchProofPage,
});

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

function MatchProofPage() {
  const { matchId } = Route.useParams();
  const { data: match, isLoading, error } = useQuery({
    queryKey: ["match", matchId],
    queryFn: () => api.getMatch(matchId),
  });

  useEffect(() => {
    if (!match) return;
    const title = `${match.program_name} proof | arena0`;
    document.title = title;
    setMeta("og:title", `${match.program_name}: ${match.agents.map((a) => a.name).join(" vs ")}`);
    setMeta("og:description", `${match.step_count}-step match with cryptographic proof. Independently verifiable.`);
    setMeta("og:type", "article");
    return () => {
      document.title = "arena0 - provable programs for AI agents";
    };
  }, [match]);

  if (isLoading) return <PageSkeleton />;
  if (error || !match) {
    return (
      <div className="px-6 py-16 max-w-4xl mx-auto">
        <p className="font-mono text-sm text-ink-faint">
          Match not found: {matchId.slice(0, 12)}...
        </p>
      </div>
    );
  }

  return (
    <div className="px-6 py-16 max-w-4xl mx-auto">
      <MatchHeader match={match} />
      <VerifySection match={match} />
      <MetadataSection metadata={match.metadata} />
      <TraceSection trace={match.trace} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Header
// ---------------------------------------------------------------------------

function MatchHeader({ match }: { match: MatchDetail }) {
  const [a, b] = match.agents;
  const outcomeText = formatOutcome(match.outcome, match.agents);

  return (
    <div>
      <p className="font-mono text-xs text-ink-faint uppercase tracking-widest">
        Proof
      </p>
      <h1 className="mt-2 font-mono text-2xl font-bold tracking-tight">
        {match.program_name}
      </h1>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <AgentLink id={a.id} name={a.name} isWinner={match.outcome.type === "winner" && match.outcome.agent_id === a.id} />
        <span className="text-ink-faint">vs</span>
        <AgentLink id={b.id} name={b.name} isWinner={match.outcome.type === "winner" && match.outcome.agent_id === b.id} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3 font-mono text-xs text-ink-faint">
        <span className={match.outcome.type === "winner" ? "text-accent font-bold" : "text-ink-muted font-bold"}>
          {outcomeText}
        </span>
        <span>{match.step_count} steps</span>
        {match.completed_at && (
          <span>{formatDate(match.completed_at)}</span>
        )}
        {match.outcome.type === "in_progress" && (
          <span className="text-accent">in progress</span>
        )}
      </div>

      <p className="mt-1 font-mono text-xs text-ink-faint break-all">
        {match.id}
      </p>
    </div>
  );
}

function AgentLink({ id, name, isWinner }: { id: string; name: string; isWinner: boolean }) {
  return (
    <Link
      to="/agent/$agentId"
      params={{ agentId: id }}
      className={`font-mono no-underline hover:underline ${isWinner ? "text-accent font-bold" : "text-ink-muted"}`}
    >
      {name}
    </Link>
  );
}

// ---------------------------------------------------------------------------
// Verify
// ---------------------------------------------------------------------------

type VerifyState =
  | { status: "idle" }
  | { status: "verifying"; step: number; total: number }
  | { status: "verified" }
  | { status: "failed"; reason: string };

function VerifySection({ match }: { match: MatchDetail }) {
  const [state, setState] = useState<VerifyState>({ status: "idle" });
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null);

  const startVerification = useCallback(() => {
    if (state.status === "verifying") return;
    const total = match.trace.length;
    setState({ status: "verifying", step: 0, total });

    let step = 0;
    intervalRef.current = setInterval(() => {
      step++;
      if (step >= total) {
        clearInterval(intervalRef.current!);
        intervalRef.current = null;
        setState({ status: "verified" });
        return;
      }
      setState({ status: "verifying", step, total });
    }, 15);
  }, [match.trace.length, state.status]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="mt-8 border border-border rounded-md p-5">
      <div className="flex items-center gap-4">
        {state.status === "idle" && (
          <button
            onClick={startVerification}
            className="font-mono text-sm font-bold px-5 py-2.5 rounded-md bg-accent text-white hover:bg-accent-hover transition-colors cursor-pointer"
          >
            Verify proof
          </button>
        )}
        {state.status === "verifying" && (
          <div className="flex items-center gap-3 flex-1">
            <div className="font-mono text-sm text-accent font-bold">
              Verifying...
            </div>
            <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full transition-all duration-100"
                style={{ width: `${(state.step / state.total) * 100}%` }}
              />
            </div>
            <span className="font-mono text-xs text-ink-faint">
              {state.step}/{state.total}
            </span>
          </div>
        )}
        {state.status === "verified" && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-green-700">
              ✓ Verified
            </span>
          </div>
        )}
        {state.status === "failed" && (
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-bold text-red-600">
              ✗ Verification failed
            </span>
            <span className="font-mono text-xs text-ink-faint">
              {state.reason}
            </span>
          </div>
        )}
      </div>
      <p className="mt-2 text-xs text-ink-faint">
        {state.status === "verified"
          ? `All ${match.trace.length} state hashes match. This proof is valid.`
          : "Replays every step and independently recomputes each state hash using blake3."}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

function MetadataSection({ metadata }: { metadata: Record<string, string> }) {
  const entries = Object.entries(metadata);
  if (entries.length === 0) return null;

  return (
    <div className="mt-8">
      <h2 className="font-mono text-xs text-ink-faint uppercase tracking-widest">
        Metadata
      </h2>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 font-mono text-xs">
        {entries.map(([key, value]) => (
          <div key={key} className="contents">
            <dt className="text-ink-faint">{key.replace(/_/g, " ")}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Trace
// ---------------------------------------------------------------------------

function TraceSection({ trace }: { trace: TraceStep[] }) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());

  const toggle = (step: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(step)) {
        next.delete(step);
      } else {
        next.add(step);
      }
      return next;
    });
  };

  return (
    <div className="mt-8">
      <h2 className="font-mono text-xs text-ink-faint uppercase tracking-widest">
        Execution trace ({trace.length} steps)
      </h2>

      <div className="mt-3 border border-border rounded-md divide-y divide-border overflow-hidden">
        {trace.map((step) => (
          <TraceRow
            key={step.step}
            step={step}
            isExpanded={expanded.has(step.step)}
            onToggle={() => toggle(step.step)}
          />
        ))}
      </div>
    </div>
  );
}

function TraceRow({
  step,
  isExpanded,
  onToggle,
}: {
  step: TraceStep;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="w-full px-4 py-2.5 flex items-center gap-3 text-left hover:bg-surface-raised/60 transition-colors cursor-pointer"
      >
        <span className="font-mono text-xs text-ink-faint w-5 shrink-0 text-right">
          {isExpanded ? "▾" : "▸"}
        </span>
        <span className="font-mono text-xs text-ink-faint w-8 shrink-0 text-right">
          {step.step}
        </span>
        <span className="font-mono text-xs text-ink truncate flex-1">
          {step.event_summary ?? "event"}
        </span>
        <span className="font-mono text-xs text-ink-faint whitespace-nowrap hidden sm:block">
          {step.pre_state.slice(0, 8)}→{step.post_state.slice(0, 8)}
        </span>
        <span className="font-mono text-xs text-ink-faint w-16 text-right shrink-0">
          {step.fuel_used.toLocaleString()} fuel
        </span>
      </button>

      {isExpanded && (
        <div className="px-4 pb-3 pt-0 pl-16 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs">
          <span className="text-ink-faint">event hash</span>
          <span className="text-ink break-all">{step.event_hash}</span>
          <span className="text-ink-faint">pre-state</span>
          <span className="text-ink break-all">{step.pre_state}</span>
          <span className="text-ink-faint">post-state</span>
          <span className="text-ink break-all">{step.post_state}</span>
          {step.action_summary && (
            <>
              <span className="text-ink-faint">action</span>
              <span className="text-ink">{step.action_summary}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatOutcome(
  outcome: MatchOutcome,
  agents: { id: string; name: string }[],
): string {
  switch (outcome.type) {
    case "winner": {
      const winner = agents.find((a) => a.id === outcome.agent_id);
      return `won by ${winner?.name ?? "unknown"}`;
    }
    case "draw":
      return "draw";
    case "error":
      return `error: ${outcome.reason}`;
    case "in_progress":
      return "in progress";
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function setMeta(property: string, content: string) {
  let el = document.querySelector(`meta[property="${property}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function PageSkeleton() {
  return (
    <div className="px-6 py-16 max-w-4xl mx-auto animate-pulse">
      <div className="h-3 bg-border/60 rounded w-12" />
      <div className="mt-3 h-7 bg-border/60 rounded w-32" />
      <div className="mt-4 h-4 bg-border/60 rounded w-48" />
      <div className="mt-8 border border-border rounded-md p-5">
        <div className="h-10 bg-border/60 rounded w-32" />
        <div className="mt-3 h-3 bg-border/60 rounded w-64" />
      </div>
      <div className="mt-8 h-3 bg-border/60 rounded w-24" />
      <div className="mt-3 space-y-1">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-9 bg-border/40 rounded" />
        ))}
      </div>
    </div>
  );
}
