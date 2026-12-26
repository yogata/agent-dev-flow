// walkScanFiles の除外契約テスト: 検証エンジン自身の実行時出力領域
// (.agentdev/integrity/ 配下) を共通走査から除外し、除外対象外の
// .agentdev/ 配下 (drafts、backlog) と docs は走査対象に含まれることを
// 一時ディレクトリで検証する。
// 除外判定は「ディレクトリ自身の相対パスが除外接頭辞 (末尾の区切りを除く)
// と一致するか、その配下にあるか」で行われることを要求する。

import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { walkScanFiles } from "../../engine/context.ts";

// 実行時 fixture の回収: 清掃失敗は握りつぶさずテスト失敗として伝達する。
const ROOTS: string[] = [];
afterAll(() => {
  const failures: string[] = [];
  for (const root of ROOTS) {
    try {
      rmSync(root, { recursive: true, force: true });
    } catch (error) {
      failures.push(`${root}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  if (failures.length > 0) {
    throw new Error(
      `fixture cleanup failed (${failures.length}/${ROOTS.length} roots):\n${failures.join("\n")}`,
    );
  }
});

function makeRoot(): string {
  const root = mkdtempSync(path.join(tmpdir(), "integrity-scan-"));
  ROOTS.push(root);
  return root;
}

function writeFile(root: string, rel: string): void {
  const abs = path.join(root, ...rel.split("/"));
  mkdirSync(path.dirname(abs), { recursive: true });
  writeFileSync(abs, `# ${rel}\n`, "utf-8");
}

describe("walkScanFiles の除外契約", () => {
  test(".agentdev/integrity/ 配下は除外され、drafts・backlog・docs は走査される", () => {
    const root = makeRoot();
    writeFile(root, ".agentdev/integrity/reports/report-a.md");
    writeFile(root, ".agentdev/integrity/summary.md");
    writeFile(root, ".agentdev/drafts/req-draft-b.md");
    writeFile(root, ".agentdev/backlog/intake/inbox/c.md");
    writeFile(root, "docs/designs/d.md");

    const paths = walkScanFiles(root).map((f) => f.path);
    expect(paths.filter((p) => p.startsWith(".agentdev/integrity/"))).toEqual([]);
    expect(paths).toContain(".agentdev/drafts/req-draft-b.md");
    expect(paths).toContain(".agentdev/backlog/intake/inbox/c.md");
    expect(paths).toContain("docs/designs/d.md");
  });

  test("接頭辞一致はディレクトリ境界を越えない (.agentdev/integrityx/ は除外しない)", () => {
    const root = makeRoot();
    writeFile(root, ".agentdev/integrity/excluded-under-integrity.md");
    writeFile(root, ".agentdev/integrityx/kept.md");

    const paths = walkScanFiles(root).map((f) => f.path);
    expect(paths).toContain(".agentdev/integrityx/kept.md");
    expect(paths).not.toContain(".agentdev/integrity/excluded-under-integrity.md");
  });
});
