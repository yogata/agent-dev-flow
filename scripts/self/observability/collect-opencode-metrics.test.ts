import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  collectOpencodeMetrics,
  parseCliArgs,
  resolveDefaultDbPath,
} from "./collect-opencode-metrics.ts";

function fixtureDb(): Database {
  const db = new Database(":memory:");
  db.run(
    "CREATE TABLE session(id TEXT PRIMARY KEY, parent_id TEXT, time_created INTEGER)",
  );
  db.run(
    "CREATE TABLE message(id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, data TEXT)",
  );
  db.run(
    "CREATE TABLE part(id TEXT PRIMARY KEY, session_id TEXT, message_id TEXT, data TEXT)",
  );

  const sess = db.query(
    "INSERT INTO session(id, parent_id, time_created) VALUES (?, ?, ?)",
  );
  sess.run("ses1", null, 1000);
  sess.run("ses2", null, 2000);
  sess.run("ses3", "ses1", 3000);

  const msg = db.query(
    "INSERT INTO message(id, session_id, time_created, data) VALUES (?, ?, ?, ?)",
  );
  const user = (id: string, sid: string, t: number) =>
    msg.run(id, sid, t, JSON.stringify({ role: "user" }));
  const assistant = (id: string, sid: string, t: number, input: number) =>
    msg.run(
      id,
      sid,
      t,
      JSON.stringify({ role: "assistant", tokens: { input, output: 10 } }),
    );

  user("u1a", "ses1", 1100);
  user("u1b", "ses1", 1500);
  assistant("m1a", "ses1", 1200, 100);
  assistant("m1b", "ses1", 1300, 200);
  assistant("m1c", "ses1", 1600, 400);
  user("u2a", "ses2", 2100);
  assistant("m2a", "ses2", 2200, 300);
  user("u3a", "ses3", 3100);
  assistant("m3a", "ses3", 3200, 999);

  const part = db.query(
    "INSERT INTO part(id, session_id, message_id, data) VALUES (?, ?, ?, ?)",
  );
  const toolInput = JSON.stringify({ command: "x" });
  part.run(
    "p1a", "ses1", "m1a",
    JSON.stringify({ type: "tool", tool: "bash", state: { input: { command: "x" }, output: "out" } }),
  );
  part.run(
    "p1b", "ses1", "m1b",
    JSON.stringify({ type: "tool", tool: "bash", state: { input: { command: "x" }, output: "out" } }),
  );
  part.run(
    "p1c", "ses1", "m1c",
    JSON.stringify({ type: "tool", tool: "background_output", state: { input: { task_id: "t1" }, output: "hello" } }),
  );
  part.run(
    "p3a", "ses3", "m3a",
    JSON.stringify({ type: "tool", tool: "bash", state: { input: { command: "x" }, output: "out" } }),
  );
  return db;
}

const baseOpts = { since: 0, until: 4000, population: "all" as const, sessionLimit: 500 };

describe("collect_opencode_metrics: 六指標の集計（全母集団）", () => {
  test("指標定義どおりの値を返す", () => {
    const db = fixtureDb();
    try {
      const report = collectOpencodeMetrics(db, ":memory:", baseOpts);
      expect(report.ok).toBe(true);
      expect(report.sessions).toBe(3);
      // user メッセージ 4 件 / セッション 3 件（user 0 件のセッションは 0 として分母に含む）
      expect(report.metrics.turns_per_session).toBeCloseTo(4 / 3, 10);
      // セッションごとの最初の assistant 入力: 100, 300, 999
      expect(report.metrics.turn1_input_tokens_avg).toBeCloseTo(1399 / 3, 10);
      // assistant 入力全体の平均: (100+200+400+300+999)/5
      expect(report.metrics.context_tokens_avg).toBeCloseTo(399.8, 10);
      // tool part 4 件 / assistant メッセージ 5 件
      expect(report.metrics.tool_parts_per_assistant_msg).toBeCloseTo(0.8, 10);
      // "hello" の UTF-8 バイト数
      expect(report.metrics.background_output_bytes_avg).toBe(5);
      // 同一セッション内の同一 (tool, 入力) 重複: ses1 の bash 同一入力 2 件 → 超過 1
      // ses3 の同一入力 bash は別セッションのため計上しない
      expect(report.metrics.tool_output_reread_total).toBe(1);
    } finally {
      db.close();
    }
  });
});

describe("collect_opencode_metrics: root 母集団限定", () => {
  test("子セッションを母集団から除外して集計する", () => {
    const db = fixtureDb();
    try {
      const report = collectOpencodeMetrics(db, ":memory:", {
        ...baseOpts,
        population: "roots",
      });
      expect(report.sessions).toBe(2);
      expect(report.metrics.turns_per_session).toBeCloseTo(1.5, 10);
      expect(report.metrics.turn1_input_tokens_avg).toBeCloseTo(200, 10);
      expect(report.metrics.context_tokens_avg).toBeCloseTo(250, 10);
      expect(report.metrics.tool_parts_per_assistant_msg).toBeCloseTo(0.75, 10);
      expect(report.metrics.tool_output_reread_total).toBe(1);
    } finally {
      db.close();
    }
  });
});

describe("collect_opencode_metrics: 空母集団", () => {
  test("対象 0 件は失敗ではなく全指標 null で返す", () => {
    const db = fixtureDb();
    try {
      const report = collectOpencodeMetrics(db, ":memory:", {
        ...baseOpts,
        since: 9e15,
        until: 9e15 + 1000,
      });
      expect(report.ok).toBe(true);
      expect(report.sessions).toBe(0);
      expect(report.metrics.turns_per_session).toBeNull();
      expect(report.metrics.context_tokens_avg).toBeNull();
      expect(report.metrics.tool_output_reread_total).toBeNull();
    } finally {
      db.close();
    }
  });
});

describe("collect_opencode_metrics: CLI 引数の検証", () => {
  test("有効な引数は受理し、不正な引数は fail-closed で拒否する", () => {
    const ok = parseCliArgs(["--db", "x.db", "--since", "1000", "--until", "2026-01-01T00:00:00Z"]);
    expect("args" in ok).toBe(true);
    if ("args" in ok) {
      expect(ok.args.population).toBe("all");
      expect(ok.args.since).toBe(1000);
      expect(ok.args.until).toBe(Date.parse("2026-01-01T00:00:00Z"));
    }

    expect("error" in parseCliArgs(["--population", "bogus"])).toBe(true);
    expect("error" in parseCliArgs(["--session-limit", "0"])).toBe(true);
    expect("error" in parseCliArgs(["--unknown", "x"])).toBe(true);
    const reversed = parseCliArgs(["--db", "x.db", "--since", "2000", "--until", "1000"]);
    expect("error" in reversed).toBe(true);
  });
});

describe("collect_opencode_metrics: cache トークンの合算", () => {
  test("cache.read + cache.write を turn1/context の双方に合算する", () => {
    const db = new Database(":memory:");
    try {
      db.run(
        "CREATE TABLE session(id TEXT PRIMARY KEY, parent_id TEXT, time_created INTEGER)",
      );
      db.run(
        "CREATE TABLE message(id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, data TEXT)",
      );
      db.run(
        "CREATE TABLE part(id TEXT PRIMARY KEY, session_id TEXT, message_id TEXT, data TEXT)",
      );
      db.query("INSERT INTO session(id, parent_id, time_created) VALUES (?, ?, ?)").run(
        "ses1",
        null,
        1000,
      );
      const msg = db.query(
        "INSERT INTO message(id, session_id, time_created, data) VALUES (?, ?, ?, ?)",
      );
      msg.run("u1", "ses1", 1100, JSON.stringify({ role: "user" }));
      msg.run(
        "m1",
        "ses1",
        1200,
        JSON.stringify({
          role: "assistant",
          tokens: { input: 100, cache: { read: 1000, write: 200 } },
        }),
      );
      msg.run("m2", "ses1", 1300, JSON.stringify({ role: "assistant", tokens: { input: 50 } }));
      const report = collectOpencodeMetrics(db, ":memory:", baseOpts);
      expect(report.metrics.turn1_input_tokens_avg).toBe(100 + 1000 + 200);
      expect(report.metrics.context_tokens_avg).toBeCloseTo((1300 + 50) / 2, 10);
      expect(report.token_breakdown.turn1_input_only_avg).toBe(100);
      expect(report.token_breakdown.turn1_cache_avg).toBe(1200);
      expect(report.token_breakdown.context_input_only_avg).toBe(75);
      expect(report.token_breakdown.context_cache_avg).toBe(600);
    } finally {
      db.close();
    }
  });
});

describe("collect_opencode_metrics: 分母・初回欠測・NaN禁止・不正記録", () => {
  test("初回 assistant の token 欠測時は後続で置換せず、tool part 分母は全 assistant 数を用いる", () => {
    const db = new Database(":memory:");
    try {
      db.run(
        "CREATE TABLE session(id TEXT PRIMARY KEY, parent_id TEXT, time_created INTEGER)",
      );
      db.run(
        "CREATE TABLE message(id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, data TEXT)",
      );
      db.run(
        "CREATE TABLE part(id TEXT PRIMARY KEY, session_id TEXT, message_id TEXT, data TEXT)",
      );
      db.query("INSERT INTO session(id, parent_id, time_created) VALUES (?, ?, ?)").run(
        "ses1",
        null,
        1000,
      );
      const msg = db.query(
        "INSERT INTO message(id, session_id, time_created, data) VALUES (?, ?, ?, ?)",
      );
      msg.run("u1", "ses1", 1100, JSON.stringify({ role: "user" }));
      // 1st assistant: token input 欠測
      msg.run("m1", "ses1", 1200, JSON.stringify({ role: "assistant", tokens: {} }));
      // 2nd assistant: input 100
      msg.run("m2", "ses1", 1300, JSON.stringify({ role: "assistant", tokens: { input: 100 } }));
      // 3rd assistant: tokens 自体なし
      msg.run("m3", "ses1", 1400, JSON.stringify({ role: "assistant" }));

      const part = db.query(
        "INSERT INTO part(id, session_id, message_id, data) VALUES (?, ?, ?, ?)",
      );
      part.run(
        "p1",
        "ses1",
        "m1",
        JSON.stringify({ type: "tool", tool: "bash", state: { input: { command: "a" } } }),
      );
      part.run(
        "p2",
        "ses1",
        "m2",
        JSON.stringify({ type: "tool", tool: "bash", state: { input: { command: "b" } } }),
      );

      const report = collectOpencodeMetrics(db, ":memory:", baseOpts);
      expect(report.metrics.turn1_input_tokens_avg).toBeNull();
      expect(report.metrics.context_tokens_avg).toBe(100);
      expect(report.metrics.tool_parts_per_assistant_msg).toBeCloseTo(2 / 3, 10);
      expect(report.denominators.assistant_messages).toBe(3);
      expect(report.denominators.assistant_messages_with_tokens).toBe(1);
      expect(report.denominators.assistant_messages_missing_tokens).toBe(2);
      expect(report.denominators.sessions_with_assistant).toBe(1);
      expect(report.denominators.sessions_with_turn1_tokens).toBe(0);
      expect(report.denominators.sessions_missing_turn1_tokens).toBe(1);
      expect(report.denominators.tool_parts).toBe(2);
    } finally {
      db.close();
    }
  });

  test("全欠測・assistant 0件・不正記録でも NaN を出力せず欠測と不正行数を明示する", () => {
    const db = new Database(":memory:");
    try {
      db.run(
        "CREATE TABLE session(id TEXT PRIMARY KEY, parent_id TEXT, time_created INTEGER)",
      );
      db.run(
        "CREATE TABLE message(id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, data TEXT)",
      );
      db.run(
        "CREATE TABLE part(id TEXT PRIMARY KEY, session_id TEXT, message_id TEXT, data TEXT)",
      );
      db.query("INSERT INTO session(id, parent_id, time_created) VALUES (?, ?, ?)").run(
        "ses1",
        null,
        1000,
      );
      const msg = db.query(
        "INSERT INTO message(id, session_id, time_created, data) VALUES (?, ?, ?, ?)",
      );
      msg.run("u1", "ses1", 1100, JSON.stringify({ role: "user" }));
      msg.run("bad_msg", "ses1", 1150, "{invalid-json");
      const part = db.query(
        "INSERT INTO part(id, session_id, message_id, data) VALUES (?, ?, ?, ?)",
      );
      part.run("bad_part", "ses1", "u1", "null");

      const report = collectOpencodeMetrics(db, ":memory:", baseOpts);
      expect(report.metrics.turns_per_session).toBe(1);
      expect(report.metrics.turn1_input_tokens_avg).toBeNull();
      expect(report.metrics.context_tokens_avg).toBeNull();
      expect(report.metrics.tool_parts_per_assistant_msg).toBeNull();
      expect(report.metrics.background_output_bytes_avg).toBeNull();
      expect(report.metrics.tool_output_reread_total).toBe(0);
      expect(report.denominators.invalid_message_rows).toBe(1);
      expect(report.denominators.invalid_part_rows).toBe(1);
      for (const value of Object.values(report.metrics)) {
        if (value !== null) expect(Number.isNaN(value)).toBe(false);
      }
    } finally {
      db.close();
    }
  });
});

describe("collect_opencode_metrics: 上限除外・期間境界・実ファイル読取専用CLI", () => {
  test("sessionLimit 超過時の除外件数と期間境界を明示する", () => {
    const db = fixtureDb();
    try {
      // fixtureDb: ses1(1000), ses2(2000), ses3(3000)
      const limited = collectOpencodeMetrics(db, ":memory:", {
        ...baseOpts,
        sessionLimit: 1,
      });
      expect(limited.matching_sessions).toBe(3);
      expect(limited.sessions).toBe(1);
      expect(limited.excluded_by_limit).toBe(2);
      expect(limited.limit_reached).toBe(true);
      expect(limited.session_limit).toBe(1);

      // 期間境界: since <= time_created < until
      const bounded = collectOpencodeMetrics(db, ":memory:", {
        since: 1000,
        until: 3000,
        population: "all",
        sessionLimit: 500,
      });
      expect(bounded.matching_sessions).toBe(2);
      expect(bounded.sessions).toBe(2);
      expect(bounded.excluded_by_limit).toBe(0);
      expect(bounded.limit_reached).toBe(false);
    } finally {
      db.close();
    }
  });

  test("実ファイル SQLite を CLI から readonly 実行し、実行前後で元 DB を変更しない", () => {
    const dir = mkdtempSync(join(tmpdir(), "opencode-metrics-test-"));
    const dbPath = join(dir, "opencode.db");
    try {
      const db = new Database(dbPath);
      db.run(
        "CREATE TABLE session(id TEXT PRIMARY KEY, parent_id TEXT, time_created INTEGER)",
      );
      db.run(
        "CREATE TABLE message(id TEXT PRIMARY KEY, session_id TEXT, time_created INTEGER, data TEXT)",
      );
      db.run(
        "CREATE TABLE part(id TEXT PRIMARY KEY, session_id TEXT, message_id TEXT, data TEXT)",
      );
      db.query("INSERT INTO session(id, parent_id, time_created) VALUES (?, ?, ?)").run(
        "ses1",
        null,
        1000,
      );
      db.query(
        "INSERT INTO message(id, session_id, time_created, data) VALUES (?, ?, ?, ?)",
      ).run("u1", "ses1", 1100, JSON.stringify({ role: "user" }));
      db.query(
        "INSERT INTO message(id, session_id, time_created, data) VALUES (?, ?, ?, ?)",
      ).run("m1", "ses1", 1200, JSON.stringify({ role: "assistant", tokens: { input: 50 } }));
      db.close();

      const beforeBytes = readFileSync(dbPath);
      const proc = Bun.spawnSync(
        [
          "bun",
          join(import.meta.dir, "collect-opencode-metrics.ts"),
          "--db",
          dbPath,
          "--since",
          "0",
          "--until",
          "5000",
          "--population",
          "roots",
        ],
        { stdout: "pipe", stderr: "pipe" },
      );
      expect(proc.exitCode).toBe(0);
      const afterBytes = readFileSync(dbPath);
      expect(Buffer.compare(beforeBytes, afterBytes)).toBe(0);

      const out = JSON.parse(new TextDecoder().decode(proc.stdout));
      expect(out.ok).toBe(true);
      expect(out.readonly).toBe(true);
      expect(out.population).toBe("roots");
      expect(out.sessions).toBe(1);
      expect(out.metrics.turns_per_session).toBe(1);
      expect(out.metrics.turn1_input_tokens_avg).toBe(50);
      expect(out.approximations.tool_parts_per_assistant_msg).toContain("全 assistant");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("resolveDefaultDbPath: 既定 DB パス解決", () => {
  test("候補がすべて未存在のとき ~/.local/share/opencode/opencode.db を既定解決する", () => {
    const path = resolveDefaultDbPath(
      {
        OPENCODE_DB: undefined,
        XDG_DATA_HOME: undefined,
        LOCALAPPDATA: undefined,
        USERPROFILE: join("C:", "Users", "fake"),
      },
      () => false,
    );
    expect(path).toBe(join("C:", "Users", "fake", ".local", "share", "opencode", "opencode.db"));
  });

  test("OPENCODE_DB 最優先、存在候補を XDG_DATA_HOME → home → LOCALAPPDATA の順で採用する", () => {
    const home = join("C:", "Users", "fake");
    const localAppData = join(home, "AppData", "Local");
    const xdgDefault = join("C:", "xdg", "opencode", "opencode.db");
    const localDefault = join(localAppData, "opencode", "opencode.db");
    expect(resolveDefaultDbPath({ OPENCODE_DB: join("C:", "custom", "db.sqlite") }, () => true)).toBe(
      join("C:", "custom", "db.sqlite"),
    );
    expect(
      resolveDefaultDbPath(
        { XDG_DATA_HOME: "C:\\xdg", LOCALAPPDATA: localAppData, USERPROFILE: home },
        (p) => p === xdgDefault || p === localDefault,
      ),
    ).toBe(xdgDefault);
    expect(
      resolveDefaultDbPath(
        { LOCALAPPDATA: localAppData, USERPROFILE: home },
        (p) => p === localDefault,
      ),
    ).toBe(localDefault);
  });
});
