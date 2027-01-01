import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { formatCompositeId, extractAllCompositeIds, nextRowNumber } from "../../../../skills/agentdev-req-file-manager/scripts/src/alloc-composite-id.ts";
import { extractCompositeIdNumbers as readAllocated } from "../../../../skills/agentdev-req-file-manager/scripts/lib/frontmatter.ts";
import { extractCompositeIdNumbers, extractReqNumber } from "../../../../skills/agentdev-artifact-validation/scripts/lib/frontmatter.ts";
import { reqNumberFromFilename } from "../../../../skills/agentdev-artifact-validation/scripts/lib/fs-helpers.ts";
import { checkSingleFile } from "../../../../skills/agentdev-artifact-validation/scripts/src/check-frontmatter-consistency.ts";
import { DEFAULT_ID_PATTERN } from "../../../../skills/agentdev-artifact-validation/scripts/src/check-req-row-existence.ts";
import { currentRequirementLineIds } from "../../../../skills/agentdev-traceability/scripts/lib/requirements.ts";
import { parseDeclarations } from "../../../../skills/agentdev-traceability/scripts/lib/declarations.ts";
import { parseSidecar } from "../../../../skills/agentdev-traceability/scripts/lib/sidecar.ts";
import { parseVerificationPolicy } from "../../../../skills/agentdev-traceability/scripts/lib/verification_scope.ts";
import { buildInventory } from "../../../../skills/agentdev-traceability/scripts/lib/inventory.ts";
import { readSharedAreaRegistration } from "../../../../skills/agentdev-supervision/scripts/lib/shared_area_registration.ts";
import { extractCurrentReqRefs } from "../../lib/current_refs.ts";

// 前提ディレクトリの自動作成（worktree 等 .agentdev 未整備環境での mkdtempSync ENOENT fail を解消する）。
// 後片付け契約は現行のまま: rmSync 対象は mkdtempSync 自己生成物に限定し、親 .agentdev/tmp は削除しない。
mkdirSync(join(process.cwd(), ".agentdev/tmp"), { recursive: true });
const root = mkdtempSync(join(process.cwd(), ".agentdev/tmp/req-digit-roundtrip-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const declaration = (id: string) => `<!-- ${["ADF", "COVERS"].join("-")}(design): ${id} -->`;

describe("TS-007/008 allocation and consumer round-trip", () => {
  for (const [req, previous] of [[1, 0], [1024, 999], [12345, 1233]] as const) {
    test(`accepts allocator output for req ${req} and row after ${previous}`, () => {
      const id = formatCompositeId(String(req), nextRowNumber([BigInt(previous)]));
      const reqId = id.slice(0, id.lastIndexOf("-"));
      const fixtureRoot = join(root, id);
      mkdirSync(join(fixtureRoot, "docs/requirements"), { recursive: true });
      const body = `---\nid: ${reqId}\n---\n| ${id} | fixture |\n`;
      writeFileSync(join(fixtureRoot, "docs/requirements", `${reqId}.md`), body, "utf8");
      expect(readAllocated(id)).toEqual({ req, row: previous + 1 });
      expect(extractCompositeIdNumbers(id)).toEqual({ req, row: previous + 1 });
      expect(extractAllCompositeIds(body)).toEqual([id]);
      expect(currentRequirementLineIds(fixtureRoot)).toEqual([id]);
      expect(parseDeclarations("fixture.md", declaration(id)).declarations[0]?.reqIds).toEqual([id]);
      const sidecar = parseSidecar("traceability/fixture.yaml", `component: fixture\ndesign:\n  fixture.md: [${id}]\n`);
      expect(sidecar.issues).toEqual([]);
      expect(sidecar.relations[0]?.reqIds).toEqual([id]);
      const policy = parseVerificationPolicy(`verification:\n  optional: [${id}]\n`);
      expect(policy.issues).toEqual([]);
      expect(policy.optionalReqIds.has(id)).toBe(true);
      expect(buildInventory(fixtureRoot).discoveredCandidates).not.toContain(`docs/requirements/${reqId}.md`);
      expect(checkSingleFile(`${reqId}.md`, body, "req").ok).toBe(true);
    });
  }

  test.each(["XRQ-12345-1234", "REQ-abc-1234", "REQ-123451234", "REQ--1234", "REQ-12345-", "REQ-12345-12x"])("rejects malformed %s", (id) => {
    expect(extractCompositeIdNumbers(id)).toBeNull();
    expect(readAllocated(id)).toBeNull();
    expect(parseDeclarations("fixture.md", declaration(id)).declarations).toEqual([]);
    expect(parseSidecar("x.yaml", `component: x\ndesign:\n  x.md: [${id}]\n`).issues.length).toBeGreaterThan(0);
    expect(parseVerificationPolicy(`verification:\n  optional: [${id}]\n`).issues.length).toBeGreaterThan(0);
  });

  test("does not truncate four-digit row numbers or five-digit requirement numbers", () => {
    const text = "REQ-0063-0123 REQ-12345-001";
    expect(extractAllCompositeIds(text)).toEqual(["REQ-0063-0123", "REQ-12345-001"]);
    expect(text.match(new RegExp(DEFAULT_ID_PATTERN, "g"))).toEqual(["REQ-0063-0123", "REQ-12345-001"]);
    expect([...readSharedAreaRegistration("req-row-mentions", text)]).toEqual(["REQ-0063-0123", "REQ-12345-001"]);
    expect(extractCurrentReqRefs(`${text} REQ-12345`)).toEqual(["REQ-12345"]);
    expect(extractReqNumber("REQ-12345")).toBe(12345);
    expect(reqNumberFromFilename("REQ-12345.md")).toBe(12345);
  });

  test("expands shared-area ranges across the former row-width limit", () => {
    const ids = readSharedAreaRegistration("req-row-mentions", "REQ-12345-999..REQ-12345-2000");
    expect(ids.size).toBe(1002);
    expect(ids.has("REQ-12345-1000")).toBe(true);
    expect(ids.has("REQ-12345-2000")).toBe(true);
  });

  test("TS-008 integrity checker detects whole increased-width row IDs and retains historical-band exclusion", () => {
    const fixture = join(root, "integrity-digit");
    mkdirSync(join(fixture, "docs/requirements"), { recursive: true });
    mkdirSync(join(fixture, "docs/guides"), { recursive: true });
    writeFileSync(join(fixture, "docs/requirements/REQ-12345.md"), "---\nid: REQ-12345\n---\n| REQ-12345-001 | fixture |\n", "utf8");
    writeFileSync(join(fixture, "docs/guides/citations.md"), "REQ-12345-001 REQ-12345-002 REQ-12345-0012 REQ-0063-0123", "utf8");
    // 検証エンジン（cli.ts）は未追跡検査のために git リポジトリを前提とする。
    spawnSync("git", ["init", "--quiet"], { cwd: fixture });
    const script = join(process.cwd(), "src/common/skills/repo-agentdev-integrity/scripts/cli.ts");
    const result = spawnSync(process.execPath, [script, "--root", fixture, "--rule", "IR-067", "--json"], { encoding: "utf8", maxBuffer: 10_000_000 });
    expect(result.error).toBeUndefined();
    expect(result.stdout).not.toBe("");
    const report: { results: readonly { ruleId: string; violations: readonly { message: string }[] }[] } = JSON.parse(result.stdout);
    const messages = report.results
      .filter((r) => r.ruleId === "IR-067")
      .flatMap((r) => r.violations.map((v) => v.message));
    expect(messages.some((m) => m.includes("REQ-12345-002"))).toBe(true);
    expect(messages.some((m) => m.includes("REQ-12345-0012"))).toBe(true);
    expect(messages.some((m) => m.includes("REQ-12345-001") && !m.includes("REQ-12345-0012"))).toBe(false);
    expect(messages.some((m) => m.includes("REQ-0063-0123"))).toBe(false);
  });

});
