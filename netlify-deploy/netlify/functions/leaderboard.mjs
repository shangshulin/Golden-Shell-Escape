import { neon } from "@netlify/neon";

const sql = neon();

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

const clampInt = (value, min, max, fallback = 0) => {
  const n = Number.parseInt(value, 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

const cleanName = (name) => {
  const value = String(name || "").trim().replace(/\s+/g, " ");
  return value.slice(0, 16) || "无名蝉";
};

async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS leaderboard (
      id BIGSERIAL PRIMARY KEY,
      player_name TEXT NOT NULL,
      stage INTEGER NOT NULL DEFAULT 0,
      score INTEGER NOT NULL DEFAULT 0,
      growth INTEGER NOT NULL DEFAULT 0,
      won BOOLEAN NOT NULL DEFAULT false,
      days INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS leaderboard_rank_idx
      ON leaderboard (won DESC, stage DESC, score DESC, days ASC, created_at ASC)
  `;
}

async function listLeaderboard() {
  await ensureSchema();
  const rows = await sql`
    SELECT
      player_name AS name,
      stage,
      score,
      growth,
      won,
      days,
      created_at
    FROM leaderboard
    ORDER BY won DESC, stage DESC, score DESC, days ASC, created_at ASC
    LIMIT 100
  `;
  return json({ ok: true, entries: rows });
}

async function submitScore(request) {
  await ensureSchema();
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "INVALID_JSON" }, 400);
  }

  const entry = {
    name: cleanName(payload.name),
    stage: clampInt(payload.stage, 0, 4),
    score: clampInt(payload.score, 0, 999999),
    growth: clampInt(payload.growth, 0, 999999),
    won: Boolean(payload.won),
    days: clampInt(payload.days, 0, 999),
  };

  await sql`
    INSERT INTO leaderboard (player_name, stage, score, growth, won, days)
    VALUES (${entry.name}, ${entry.stage}, ${entry.score}, ${entry.growth}, ${entry.won}, ${entry.days})
  `;

  return listLeaderboard();
}

export default async function handler(request) {
  try {
    if (request.method === "GET") return listLeaderboard();
    if (request.method === "POST") return submitScore(request);
    return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
  } catch (error) {
    console.error(error);
    return json({ ok: false, error: "SERVER_ERROR" }, 500);
  }
}
