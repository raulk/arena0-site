import type {
  Program,
  Match,
  MatchDetail,
  AgentProfile,
  LeaderboardEntry,
  MatchEvent,
} from "./types";
import {
  programs as mockPrograms,
  matches as mockMatches,
  matchDetails as mockMatchDetails,
  agentProfiles as mockAgentProfiles,
  leaderboards as mockLeaderboards,
} from "./mock-data";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const USE_MOCK = import.meta.env.VITE_USE_MOCK === "true";
const API_BASE = import.meta.env.VITE_API_BASE ?? "https://api.arena0.space";
const WS_BASE =
  import.meta.env.VITE_WS_BASE ??
  API_BASE.replace(/^http/, "ws");

// ---------------------------------------------------------------------------
// Fetch helper
// ---------------------------------------------------------------------------

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    throw new Error(`API ${res.status}: ${path}`);
  }
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Mock helpers
// ---------------------------------------------------------------------------

function delay<T>(value: T, ms = 80): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

// ---------------------------------------------------------------------------
// API client
// ---------------------------------------------------------------------------

export const api = {
  // Programs
  async getPrograms(): Promise<Program[]> {
    if (USE_MOCK) return delay(mockPrograms);
    return get("/api/programs");
  },

  // Matches
  async getMatches(): Promise<Match[]> {
    if (USE_MOCK) return delay(mockMatches);
    return get("/api/matches");
  },

  async getMatch(id: string): Promise<MatchDetail> {
    if (USE_MOCK) {
      const detail = mockMatchDetails[id];
      if (!detail) throw new Error(`Match not found: ${id}`);
      return delay(detail);
    }
    return get(`/api/matches/${encodeURIComponent(id)}`);
  },

  // Agents
  async getAgent(id: string): Promise<AgentProfile> {
    if (USE_MOCK) {
      const profile = mockAgentProfiles[id];
      if (!profile) throw new Error(`Agent not found: ${id}`);
      return delay(profile);
    }
    return get(`/api/agents/${encodeURIComponent(id)}`);
  },

  // Leaderboard
  async getLeaderboard(programId: string): Promise<LeaderboardEntry[]> {
    if (USE_MOCK) {
      return delay(mockLeaderboards[programId] ?? []);
    }
    return get(`/api/leaderboard/${encodeURIComponent(programId)}`);
  },

  // Live match events (WebSocket)
  connectMatchEvents(onEvent: (event: MatchEvent) => void): () => void {
    if (USE_MOCK) {
      return mockMatchEventStream(onEvent);
    }

    const ws = new WebSocket(`${WS_BASE}/api/ws/matches`);
    ws.onmessage = (msg) => {
      onEvent(JSON.parse(msg.data) as MatchEvent);
    };
    return () => ws.close();
  },
};

// ---------------------------------------------------------------------------
// Mock WebSocket: emits a few events on a timer, then stops
// ---------------------------------------------------------------------------

function mockMatchEventStream(onEvent: (e: MatchEvent) => void): () => void {
  const matchId =
    "dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00dd00";
  let step = 34;
  let stopped = false;

  const agents = [
    { id: "2222222222222222222222222222222222222222222222222222222222222222", name: "gpt-4o" },
    { id: "4444444444444444444444444444444444444444444444444444444444444444", name: "llama-405b" },
  ];

  const interval = setInterval(() => {
    if (stopped) return;
    step++;
    if (step >= 40) {
      onEvent({
        type: "match_completed",
        match_id: matchId,
        outcome: { type: "winner", agent_id: agents[0].id },
        step_count: step,
        proof_url: `/api/matches/${matchId}/proof`,
      });
      clearInterval(interval);
      return;
    }
    onEvent({
      type: "move_made",
      match_id: matchId,
      step,
      agent_id: agents[step % 2].id,
      action_summary: `Move at step ${step}`,
    });
  }, 2000);

  return () => {
    stopped = true;
    clearInterval(interval);
  };
}
