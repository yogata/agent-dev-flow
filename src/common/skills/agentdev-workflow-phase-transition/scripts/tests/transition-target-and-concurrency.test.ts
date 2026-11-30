import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseTransitionRecord } from "../lib/schema.ts";
import { applyRecord, lookupRecord } from "../lib/store.ts";
import { checkIdentityAgainstRecord, parseIdentity } from "../lib/identity.ts";

const baseRecord = {
  key: "transition-20261130-001",
  scope: "work-scope-a",
  targetVersion: "v5.1",
  fromPhase: "requirements",
  toPhase: "design",
  recordedAt: "2026-11-30T09:00:00Z",
};

type ApplyOutcome = { ok: true; value: Awaited<ReturnType<typeof applyRecord>> } | { ok: false; reason: string };

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "phase-transition-target-"));
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

async function settle(application: Promise<Awaited<ReturnType<typeof applyRecord>>>): Promise<ApplyOutcome> {
  try {
    return { ok: true, value: await application };
  } catch (cause) {
    return { ok: false, reason: cause instanceof Error ? cause.message : String(cause) };
  }
}

async function assertSingleRecordFile(expected: typeof baseRecord): Promise<void> {
  const files = (await readdir(dir)).filter((f) => f.endsWith(".json"));
  expect(files).toEqual([`${encodeURIComponent(expected.key)}.json`]);
  const content = await readFile(join(dir, `${encodeURIComponent(expected.key)}.json`), "utf8");
  expect(JSON.parse(content)).toEqual(expected);
}

describe("targetVersion is required by the record schema", () => {
  test("rejects a record missing targetVersion", () => {
    const withoutTargetVersion = {
      key: baseRecord.key,
      scope: baseRecord.scope,
      fromPhase: baseRecord.fromPhase,
      toPhase: baseRecord.toPhase,
      recordedAt: baseRecord.recordedAt,
    };
    expect(parseTransitionRecord(withoutTargetVersion).ok).toBe(false);
  });

  test("rejects an empty-string targetVersion", () => {
    expect(parseTransitionRecord({ ...baseRecord, targetVersion: "" }).ok).toBe(false);
  });
});

describe("concurrent same-key applies never lose the first record", () => {
  test("differing content: exclusive create keeps one complete record and refuses the other", async () => {
    const other = { ...baseRecord, scope: "work-scope-b", recordedAt: "2026-11-30T10:00:00Z" };
    const outcomes = await Promise.all([settle(applyRecord(dir, baseRecord)), settle(applyRecord(dir, other))]);
    const recorded = outcomes.filter((o) => o.ok && o.value.result === "recorded");
    const refused = outcomes.filter((o) => !o.ok);
    expect(recorded.length).toBe(1);
    expect(refused.length).toBe(1);
    const [soleRefused] = refused;
    if (soleRefused === undefined || soleRefused.ok) throw new Error("expected one refused apply");
    expect(soleRefused.reason).toContain("differs from the recorded transition");
    const [soleRecorded] = recorded;
    if (soleRecorded === undefined || !soleRecorded.ok || soleRecorded.value.result !== "recorded") {
      throw new Error("expected one recorded apply");
    }
    await assertSingleRecordFile(soleRecorded.value.record);
  });

  test("same content: the loser restores the winner's record as a duplicate", async () => {
    const same = { ...baseRecord, recordedAt: "2026-11-30T11:30:00Z" };
    const outcomes = await Promise.all([settle(applyRecord(dir, baseRecord)), settle(applyRecord(dir, same))]);
    const recorded = outcomes.filter((o) => o.ok && o.value.result === "recorded");
    const duplicated = outcomes.filter((o) => o.ok && o.value.result === "duplicate");
    expect(recorded.length).toBe(1);
    expect(duplicated.length).toBe(1);
    const [soleRecorded] = recorded;
    if (soleRecorded === undefined || !soleRecorded.ok || soleRecorded.value.result !== "recorded") {
      throw new Error("expected one recorded apply");
    }
    const [soleDuplicate] = duplicated;
    if (soleDuplicate === undefined || !soleDuplicate.ok || soleDuplicate.value.result !== "duplicate") {
      throw new Error("expected one duplicated apply");
    }
    expect(soleDuplicate.value.record.recordedAt).toBe(soleRecorded.value.record.recordedAt);
    await assertSingleRecordFile(soleRecorded.value.record);
  });

  test("contrast: with absence observed up front, only the exclusive create guards the first record", async () => {
    expect(await lookupRecord(dir, baseRecord.key)).toEqual({ result: "absent" });
    const other = { ...baseRecord, scope: "work-scope-b", recordedAt: "2026-11-30T10:00:00Z" };
    const outcomes = await Promise.all([settle(applyRecord(dir, baseRecord)), settle(applyRecord(dir, other))]);
    const recorded = outcomes.filter((o) => o.ok && o.value.result === "recorded");
    const refused = outcomes.filter((o) => !o.ok);
    expect(recorded.length).toBe(1);
    expect(refused.length).toBe(1);
    const [soleRecorded] = recorded;
    if (soleRecorded === undefined || !soleRecorded.ok || soleRecorded.value.result !== "recorded") {
      throw new Error("expected one recorded apply");
    }
    await assertSingleRecordFile(soleRecorded.value.record);
  });
});

describe("identity target_version is checked against the record", () => {
  test("parseIdentity reads target_version including the empty initial value", () => {
    expect(parseIdentity('project: "p"\ntarget_version: ""\ncurrent_phase: "c"\n')).toEqual({
      project: "p",
      targetVersion: "",
      currentPhase: "c",
    });
  });

  test("holds a different target_version (operations depending on the record are held)", async () => {
    await applyRecord(dir, baseRecord);
    const lookup = await lookupRecord(dir, baseRecord.key);
    if (lookup.result !== "existing") throw new Error("the applied record must be found");
    const identity = parseIdentity('project: "work-scope-a"\ntarget_version: "v5.0"\ncurrent_phase: "design"\n');
    const check = checkIdentityAgainstRecord(identity, lookup.record);
    expect(check.ok).toBe(false);
    if (!check.ok) {
      expect(check.reasons.some((reason) => reason.includes("v5.0"))).toBe(true);
    }
  });

  test("holds an empty identity target_version instead of treating it as a match", async () => {
    await applyRecord(dir, baseRecord);
    const lookup = await lookupRecord(dir, baseRecord.key);
    if (lookup.result !== "existing") throw new Error("the applied record must be found");
    const identity = parseIdentity('project: "work-scope-a"\ntarget_version: ""\ncurrent_phase: "design"\n');
    const check = checkIdentityAgainstRecord(identity, lookup.record);
    expect(check.ok).toBe(false);
    if (!check.ok) {
      expect(check.reasons[0]).toContain("target_version is empty");
    }
  });
});
