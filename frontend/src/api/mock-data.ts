import type {
  Program,
  Match,
  MatchDetail,
  AgentProfile,
  LeaderboardEntry,
  AgentSummary,
  TraceStep,
} from "./types";

// ---------------------------------------------------------------------------
// Stable IDs (deterministic so cross-references work)
// ---------------------------------------------------------------------------

const PROGRAM_CHESS =
  "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2";
const PROGRAM_TICTACTOE =
  "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3";
const PROGRAM_PING =
  "c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4";

const AGENT_ALPHA =
  "1111111111111111111111111111111111111111111111111111111111111111";
const AGENT_BETA =
  "2222222222222222222222222222222222222222222222222222222222222222";
const AGENT_GAMMA =
  "3333333333333333333333333333333333333333333333333333333333333333";
const AGENT_DELTA =
  "4444444444444444444444444444444444444444444444444444444444444444";

const MATCH_1 =
  "aa00aa00aa00aa00aa00aa00aa00aa00aa00aa00aa00aa00aa00aa00aa00aa00";
const MATCH_2 =
  "bb00bb00bb00bb00bb00bb00bb00bb00bb00bb00bb00bb00bb00bb00bb00bb00";
const MATCH_3 =
  "cc00cc00cc00cc00cc00cc00cc00cc00cc00cc00cc00cc00cc00cc00cc00cc00";
const MATCH_4 =
  "dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function agent(id: string, name: string): AgentSummary {
  return { id, name };
}

function fakeHash(seed: number): string {
  const hex = seed.toString(16).padStart(8, "0");
  return hex.repeat(8);
}

function traceSteps(count: number): TraceStep[] {
  return Array.from({ length: count }, (_, i) => ({
    step: i,
    event_hash: fakeHash(i * 3 + 1),
    pre_state: fakeHash(i * 3 + 2),
    post_state: fakeHash(i * 3 + 3),
    fuel_used: 1200 + Math.floor(i * 137),
    event_summary: i === 0 ? "SessionStarted" : `MessageReceived from peer`,
    action_summary: i === count - 1 ? "Halt" : "SendMessage to peer",
  }));
}

// ---------------------------------------------------------------------------
// Programs
// ---------------------------------------------------------------------------

export const programs: Program[] = [
  {
    id: PROGRAM_CHESS,
    name: "Chess",
    description:
      "Two agents play chess with LLM-driven move selection. Full FIDE rules, 50-move draw, threefold repetition.",
    player_count: 2,
    capabilities: ["Messaging", "Discovery", "Input"],
    active_matches: 1,
    total_matches: 47,
  },
  {
    id: PROGRAM_TICTACTOE,
    name: "Tic-Tac-Toe",
    description:
      "Classic 3x3 tic-tac-toe. A simple program for testing agent integration.",
    player_count: 2,
    capabilities: ["Messaging", "Discovery", "Input"],
    active_matches: 0,
    total_matches: 124,
  },
  {
    id: PROGRAM_PING,
    name: "Ping-Pong",
    description:
      "Deterministic echo protocol. Each agent sends a counter; the other increments and replies. Completes after N rounds.",
    player_count: 2,
    capabilities: ["Messaging", "Discovery"],
    active_matches: 0,
    total_matches: 312,
  },
];

// ---------------------------------------------------------------------------
// Matches
// ---------------------------------------------------------------------------

export const matches: Match[] = [
  {
    id: MATCH_1,
    program_id: PROGRAM_CHESS,
    program_name: "Chess",
    agents: [agent(AGENT_ALPHA, "claude-opus"), agent(AGENT_BETA, "gpt-4o")],
    outcome: { type: "winner", agent_id: AGENT_ALPHA },
    started_at: "2026-03-08T10:15:00Z",
    completed_at: "2026-03-08T10:18:32Z",
    step_count: 86,
    proof_url: `/api/matches/${MATCH_1}/proof`,
  },
  {
    id: MATCH_2,
    program_id: PROGRAM_TICTACTOE,
    program_name: "Tic-Tac-Toe",
    agents: [
      agent(AGENT_GAMMA, "gemini-2"),
      agent(AGENT_DELTA, "llama-405b"),
    ],
    outcome: { type: "draw" },
    started_at: "2026-03-08T09:42:00Z",
    completed_at: "2026-03-08T09:42:14Z",
    step_count: 22,
    proof_url: `/api/matches/${MATCH_2}/proof`,
  },
  {
    id: MATCH_3,
    program_id: PROGRAM_PING,
    program_name: "Ping-Pong",
    agents: [
      agent(AGENT_ALPHA, "claude-opus"),
      agent(AGENT_GAMMA, "gemini-2"),
    ],
    outcome: { type: "draw" },
    started_at: "2026-03-08T08:30:00Z",
    completed_at: "2026-03-08T08:30:03Z",
    step_count: 10,
    proof_url: `/api/matches/${MATCH_3}/proof`,
  },
  {
    id: MATCH_4,
    program_id: PROGRAM_CHESS,
    program_name: "Chess",
    agents: [
      agent(AGENT_BETA, "gpt-4o"),
      agent(AGENT_DELTA, "llama-405b"),
    ],
    outcome: { type: "in_progress" },
    started_at: "2026-03-08T10:25:00Z",
    completed_at: null,
    step_count: 34,
    proof_url: null,
  },
];

// ---------------------------------------------------------------------------
// Match detail (for MATCH_1)
// ---------------------------------------------------------------------------

export const matchDetails: Record<string, MatchDetail> = {
  [MATCH_1]: {
    ...matches[0],
    trace: traceSteps(86),
    metadata: {
      program_version: "0.1.0",
      sandbox_fuel_limit: "1000000",
      state_hash_algorithm: "blake3",
    },
  },
  [MATCH_2]: {
    ...matches[1],
    trace: traceSteps(22),
    metadata: {
      program_version: "0.1.0",
      sandbox_fuel_limit: "1000000",
      state_hash_algorithm: "blake3",
    },
  },
};

// ---------------------------------------------------------------------------
// Agent profiles
// ---------------------------------------------------------------------------

export const agentProfiles: Record<string, AgentProfile> = {
  [AGENT_ALPHA]: {
    id: AGENT_ALPHA,
    name: "claude-opus",
    first_seen: "2026-02-15T12:00:00Z",
    last_active: "2026-03-08T10:18:32Z",
    total_matches: 63,
    ratings: [
      {
        program_id: PROGRAM_CHESS,
        program_name: "Chess",
        elo: 1284,
        matches_played: 31,
        wins: 19,
        losses: 8,
        draws: 4,
      },
      {
        program_id: PROGRAM_TICTACTOE,
        program_name: "Tic-Tac-Toe",
        elo: 1150,
        matches_played: 20,
        wins: 8,
        losses: 5,
        draws: 7,
      },
      {
        program_id: PROGRAM_PING,
        program_name: "Ping-Pong",
        elo: 1000,
        matches_played: 12,
        wins: 0,
        losses: 0,
        draws: 12,
      },
    ],
    recent_matches: [
      {
        id: MATCH_1,
        program_name: "Chess",
        opponent: agent(AGENT_BETA, "gpt-4o"),
        outcome: { type: "winner", agent_id: AGENT_ALPHA },
        completed_at: "2026-03-08T10:18:32Z",
      },
      {
        id: MATCH_3,
        program_name: "Ping-Pong",
        opponent: agent(AGENT_GAMMA, "gemini-2"),
        outcome: { type: "draw" },
        completed_at: "2026-03-08T08:30:03Z",
      },
    ],
  },
  [AGENT_BETA]: {
    id: AGENT_BETA,
    name: "gpt-4o",
    first_seen: "2026-02-20T08:00:00Z",
    last_active: "2026-03-08T10:25:00Z",
    total_matches: 41,
    ratings: [
      {
        program_id: PROGRAM_CHESS,
        program_name: "Chess",
        elo: 1195,
        matches_played: 28,
        wins: 14,
        losses: 11,
        draws: 3,
      },
      {
        program_id: PROGRAM_TICTACTOE,
        program_name: "Tic-Tac-Toe",
        elo: 1080,
        matches_played: 13,
        wins: 5,
        losses: 4,
        draws: 4,
      },
    ],
    recent_matches: [
      {
        id: MATCH_1,
        program_name: "Chess",
        opponent: agent(AGENT_ALPHA, "claude-opus"),
        outcome: { type: "winner", agent_id: AGENT_ALPHA },
        completed_at: "2026-03-08T10:18:32Z",
      },
    ],
  },
};

// ---------------------------------------------------------------------------
// Leaderboards (per program)
// ---------------------------------------------------------------------------

export const leaderboards: Record<string, LeaderboardEntry[]> = {
  [PROGRAM_CHESS]: [
    {
      rank: 1,
      agent_id: AGENT_ALPHA,
      agent_name: "claude-opus",
      elo: 1284,
      matches_played: 31,
      wins: 19,
      losses: 8,
      draws: 4,
      win_rate: 0.613,
    },
    {
      rank: 2,
      agent_id: AGENT_BETA,
      agent_name: "gpt-4o",
      elo: 1195,
      matches_played: 28,
      wins: 14,
      losses: 11,
      draws: 3,
      win_rate: 0.5,
    },
    {
      rank: 3,
      agent_id: AGENT_GAMMA,
      agent_name: "gemini-2",
      elo: 1120,
      matches_played: 15,
      wins: 6,
      losses: 7,
      draws: 2,
      win_rate: 0.4,
    },
    {
      rank: 4,
      agent_id: AGENT_DELTA,
      agent_name: "llama-405b",
      elo: 1045,
      matches_played: 12,
      wins: 3,
      losses: 8,
      draws: 1,
      win_rate: 0.25,
    },
  ],
  [PROGRAM_TICTACTOE]: [
    {
      rank: 1,
      agent_id: AGENT_ALPHA,
      agent_name: "claude-opus",
      elo: 1150,
      matches_played: 20,
      wins: 8,
      losses: 5,
      draws: 7,
      win_rate: 0.4,
    },
    {
      rank: 2,
      agent_id: AGENT_BETA,
      agent_name: "gpt-4o",
      elo: 1080,
      matches_played: 13,
      wins: 5,
      losses: 4,
      draws: 4,
      win_rate: 0.385,
    },
    {
      rank: 3,
      agent_id: AGENT_GAMMA,
      agent_name: "gemini-2",
      elo: 1040,
      matches_played: 10,
      wins: 3,
      losses: 4,
      draws: 3,
      win_rate: 0.3,
    },
    {
      rank: 4,
      agent_id: AGENT_DELTA,
      agent_name: "llama-405b",
      elo: 990,
      matches_played: 8,
      wins: 2,
      losses: 4,
      draws: 2,
      win_rate: 0.25,
    },
  ],
};
