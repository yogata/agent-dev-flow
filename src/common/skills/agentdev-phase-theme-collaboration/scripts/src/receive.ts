/**
 * CLI: 外部AIの戻り入力の受理・採否記録生成（O(n) 線形走査、fail-closed）。
 *
 * bun src/receive.ts --input <path | -> [--adopt <id|title>]... [--prior <path> | --prior-received <受領記録.md>...]
 *                    [--prior-label <label>] [--provenance <kind | <id|title>=<kind>>]...
 *
 * - --input `-` で stdin（貼付経路）、パスでファイル経路。両経路は同一正規化で同一 JSON
 * - --adopt は利用者の明示採用指示（repeatable）。各指示は1エントリに一意に解決され、
 *   複数エントリに対応する場合は判断不能として非ゼロ終了
 * - --prior は既存の採否記録 JSON、--prior-received は受領記録ファイル（repeatable）。
 *   受領記録から重複判定表を構築するため、採否記録 JSON の恒久保存に依存しない
 * - --provenance は受領内容の由来（repeatable。`<kind>` で全体既定、
 *   `<id|title>=<kind>` で個別指定。採用根拠とは別記録であり由来だけで採用済みと扱わない）
 * - 明示採用指示に該当エントリがない場合は非ゼロ終了（fail-closed）
 */
import { readFile } from "node:fs/promises";
import { parseArgs, printJson, fail, requireFlag } from "../lib/cli.ts";
import { receiveReturnInput, loadPriorRecord, type PriorDigestTable } from "../lib/receive.ts";
import { type ReceiveResult } from "../lib/schema.ts";
import { parseReceivedRecordText } from "../lib/received-record.ts";
import { priorDigestsFromReceivedRecord } from "../lib/reflection.ts";

async function readInputText(flag: string): Promise<string> {
  if (flag === "-") {
    return await new Promise<string>((resolve, reject) => {
      let text = "";
      process.stdin.setEncoding("utf8");
      process.stdin.on("data", (chunk) => {
        text += chunk;
      });
      process.stdin.on("end", () => resolve(text));
      process.stdin.on("error", reject);
    });
  }
  return await readFile(flag, "utf8");
}

const args = parseArgs(process.argv.slice(2), ["adopt", "provenance", "prior-received"]);
const inputFlag = requireFlag(args, "input");
const adoptIds = args.repeatFlags.get("adopt") ?? [];
const priorPath = args.flags.get("prior") ?? null;
const priorReceivedPaths = args.repeatFlags.get("prior-received") ?? [];
const priorLabel = args.flags.get("prior-label") ?? null;
const provenanceSpecs = args.repeatFlags.get("provenance") ?? [];

if (priorPath !== null && priorReceivedPaths.length > 0) {
  fail("--prior と --prior-received は併用できない（fail-closed）");
}

try {
  const rawText = await readInputText(inputFlag);
  let prior: ReceiveResult | PriorDigestTable | null = null;
  if (priorPath !== null) {
    prior = loadPriorRecord(JSON.parse(await readFile(priorPath, "utf8")));
  } else if (priorReceivedPaths.length > 0) {
    // 受領記録の恒久実ファイルから重複判定表を構築する（受領日時の昇順で後勝ちマージ）。
    const records = await Promise.all(
      priorReceivedPaths.map(async (path) => ({ path, parsed: parseReceivedRecordText(await readFile(path, "utf8"), path) })),
    );
    const ordered = [...records].sort((a, b) => a.parsed.meta.receivedAt.localeCompare(b.parsed.meta.receivedAt));
    const digests = new Map<string, string>();
    for (const record of ordered) {
      const table = priorDigestsFromReceivedRecord(record.path, record.parsed.body);
      for (const [key, digest] of table.digests) {
        digests.set(key, digest);
      }
    }
    prior = { kind: "received-record-digests", digests, label: priorReceivedPaths.join(", ") };
  }
  const result = receiveReturnInput(
    rawText,
    adoptIds,
    prior,
    priorLabel ?? (priorPath !== null ? priorPath : priorReceivedPaths.length > 0 ? priorReceivedPaths.join(", ") : null),
    provenanceSpecs,
  );
  printJson(result);
} catch (error) {
  fail(`戻り入力の受理に失敗した: ${error instanceof Error ? error.message : String(error)}`);
}
