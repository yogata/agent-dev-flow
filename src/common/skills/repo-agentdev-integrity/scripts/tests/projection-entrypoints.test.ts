import { afterAll, expect, test } from "bun:test";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(import.meta.dir, "../../../../../..");
const temp = mkdtempSync(path.join(tmpdir(), "integrity-projection-"));
const projection = path.join(temp, ".opencode/skills/repo-agentdev-integrity");
cpSync(path.join(root, ".opencode/skills/repo-agentdev-integrity"), projection, { recursive: true });
afterAll(() => rmSync(temp, { recursive: true, force: true }));

for (const entry of ["scripts/check_autogen_freshness.ts", "scripts/cli.ts"]) {
  test(`独立した copy 投影から ${entry} を起動できる`, () => {
    const result = spawnSync(process.execPath, [path.join(projection, entry), "--help"], { encoding: "utf8" });
    expect(result.status).toBe(0);
    expect(result.stderr).not.toContain("Cannot find module");
  });
}

test("投影の未解決 import は起動検査で検出される", () => {
  const target = path.join(projection, "scripts/generate_indexes/markers.ts");
  const original = readFileSync(target, "utf8");
  const broken = original.replace("../../lib/markdown-structure.ts", "../../../agentdev-artifact-validation/scripts/lib/markdown-structure.ts");
  expect(broken).not.toBe(original);
  try {
    writeFileSync(target, broken);
    const result = spawnSync(process.execPath, [path.join(projection, "scripts/check_autogen_freshness.ts"), "--help"], { encoding: "utf8" });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain("Cannot find module");
  } finally {
    writeFileSync(target, original);
  }
});
