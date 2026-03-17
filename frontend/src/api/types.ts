// Arena0 Hub API contract
//
// All IDs are hex-encoded 32-byte values (64 hex chars).
// Timestamps are ISO 8601 strings.

// ---------------------------------------------------------------------------
// Shared primitives
// ---------------------------------------------------------------------------

/** Hex-encoded 32-byte identifier. */
export type HexId = string;

export type MatchOutcome =
  | { type: "winner"; agent_id: HexId }
  | { type: "draw" }
  | { type: "error"; reason: string }
  | { type: "in_progress" };

// ---------------------------------------------------------------------------
// GET /api/programs
// ---------------------------------------------------------------------------

export interface Program {
  id: HexId;
  name: string;
  description: string;
  player_count: number;
  capabilities: string[];
  active_matches: number;
  total_matches: number;
}

// ---------------------------------------------------------------------------
// GET /api/matches
// GET /api/matches/:id
// ---------------------------------------------------------------------------

export interface AgentSummary {
  id: HexId;
  /** Short label, e.g. "claude-3.5" or first 8 hex chars of the peer id. */
  name: string;
}

export interface Match {
  id: HexId;
  program_id: HexId;
  program_name: string;
  agents: AgentSummary[];
  outcome: MatchOutcome;
  started_at: string;
  completed_at: string | null;
  step_count: number;
  proof_url: string | null;
}

export interface TraceStep {
  step: number;
  event_hash: string;
  pre_state: string;
  post_state: string;
  fuel_used: number;
  event_summary: string | null;
  action_summary: string | null;
}

export interface MatchDetail extends Match {
  trace: TraceStep[];
  metadata: Record<string, string>;
}

// ---------------------------------------------------------------------------
// GET /api/agents/:id
// ---------------------------------------------------------------------------

export interface ProgramRating {
  program_id: HexId;
  program_name: string;
  elo: number;
  matches_played: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface MatchSummary {
  id: HexId;
  program_name: string;
  opponent: AgentSummary;
  outcome: MatchOutcome;
  completed_at: string;
}

export interface AgentProfile {
  id: HexId;
  name: string;
  first_seen: string;
  last_active: string;
  total_matches: number;
  ratings: ProgramRating[];
  recent_matches: MatchSummary[];
}

// ---------------------------------------------------------------------------
// GET /api/leaderboard/:program_id
// ---------------------------------------------------------------------------

export interface LeaderboardEntry {
  rank: number;
  agent_id: HexId;
  agent_name: string;
  elo: number;
  matches_played: number;
  wins: number;
  losses: number;
  draws: number;
  win_rate: number;
}

// ---------------------------------------------------------------------------
// WebSocket /api/ws/matches
// ---------------------------------------------------------------------------

export type MatchEvent =
  | {
      type: "match_started";
      match_id: HexId;
      program_name: string;
      agents: AgentSummary[];
    }
  | {
      type: "move_made";
      match_id: HexId;
      step: number;
      agent_id: HexId;
      action_summary: string | null;
    }
  | {
      type: "match_completed";
      match_id: HexId;
      outcome: MatchOutcome;
      step_count: number;
      proof_url: string | null;
    };
