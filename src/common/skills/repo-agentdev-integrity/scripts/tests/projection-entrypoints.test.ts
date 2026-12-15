import { afterAll, expect, test } from "bun:test";
import { cpSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = path.resolve(import.meta.dir, "../../../../../..");
const temp = mkdtempSync(path.join(tmpdir(), "integrity-projection-"));
const projection = path.join(temp, ".opencode/skills/repo-agentdev-integrity");
cpSync(path.join(root, ".opencode/skills/repo-agentdev-integrity"), projection, { recursive: true });
afterAll(() => rmSync(temp, { recursive: true, force: true }));

for (const entry of ["scripts/cli.ts"]) {
  test(`独立した copy 投影から ${entry} を起動できる`, () => {
    const result = spawnSync(process.execPath, [path.join(projection, entry), "--help"], { encoding: "utf8" });
    expect(result.status).toBe(0);
    expect(result.stderr).not.toContain("Cannot find module");
  });
}
