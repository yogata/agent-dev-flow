/**
 * CLI: 採用項目と正規成果物の機械照合（反映レベルの冪等の機械的部分）。
 *
 * bun src/reflection.ts (--items <items.json | -> | --received <受領記録.md>) --artifact <path>...
 *
 * - --items は採用項目の JSON 配列（{ id, title, bodyDigest, body }）。
 *   body から digest を再算出して bodyDigest と突合し、不整合は非ゼロ終了（fail-closed）
 * - --received は受領記録ファイル。採用根拠（adoptionBasis）のある受領のエントリを照合対象にする
 * - 出力は項目ごとの照合結果（reflected / reflectedPath）と件数。項目本文は複写しない
 * - 機械照合は行集合包含の決定的判定であり、合格は反映の必要条件である。
 *   未反映の列挙は反映確認対象の限定であり、適用判断を代替しない
 */
import { readFile } from "node:fs/promises";
import { parseArgs, printJson, fail } from "../lib/cli.ts";
import { digestBody, normalizeBody, normalizeInput } from "../lib/receive.ts";
import { parseReceivedRecordText } from "../lib/received-record.ts";
import {
  adoptedItemsFromReceivedRecord,
  assessReflection,
  type AdoptedItem,
  type ArtifactContent,
} from "../lib/reflection.ts";

interface ItemInput {
  readonly id: string;
  readonly title: string;
  readonly bodyDigest: string;
  readonly body: string;
}

function parseItemInputs(value: unknown): readonly AdoptedItem[] {
  if (!Array.isArray(value)) {
    throw new Error("items は配列である必要がある");
  }
  return value.map((raw, index) => {
    if (typeof raw !== "object" || raw === null) {
      throw new Error(`items[${index}] がオブジェクトでない`);
    }
    const entry = raw as Record<string, unknown>;
    const id = entry["id"];
    const title = entry["title"];
    const bodyDigest = entry["bodyDigest"];
    const body = entry["body"];
    if (typeof id !== "string" || id.length === 0 || typeof title !== "string") {
      throw new Error(`items[${index}] の id・title が不正`);
    }
    if (typeof body !== "string") {
      throw new Error(`items[${index}].body が不正`);
    }
    const normalizedBody = normalizeBody(normalizeInput(body).split("\n"));
    const recomputed = digestBody(normalizedBody);
    if (typeof bodyDigest !== "string" || bodyDigest !== recomputed) {
      throw new Error(`items[${index}] の bodyDigest が本文と不整合（fail-closed）: ${String(bodyDigest)}`);
    }
    return { id, title, bodyDigest, normalizedBody };
  });
}

const args = parseArgs(process.argv.slice(2), ["artifact"]);
const itemsFlag = args.flags.get("items") ?? null;
const receivedFlag = args.flags.get("received") ?? null;
const artifactPaths = args.repeatFlags.get("artifact") ?? [];

try {
  if ((itemsFlag === null) === (receivedFlag === null)) {
    fail("--items と --received はどちらか1つだけ指定する（fail-closed）");
  }
  if (artifactPaths.length === 0) {
    fail("--artifact は1件以上指定する（fail-closed）");
  }
  let items: readonly AdoptedItem[];
  if (itemsFlag !== null) {
    const text = itemsFlag === "-"
      ? await new Promise<string>((resolve, reject) => {
          let buffered = "";
          process.stdin.setEncoding("utf8");
          process.stdin.on("data", (chunk) => {
            buffered += chunk;
          });
          process.stdin.on("end", () => resolve(buffered));
          process.stdin.on("error", reject);
        })
      : await readFile(itemsFlag, "utf8");
    items = parseItemInputs(JSON.parse(text));
  } else {
    const receivedPath = receivedFlag ?? "";
    const parsed = parseReceivedRecordText(await readFile(receivedPath, "utf8"), receivedPath);
    items = adoptedItemsFromReceivedRecord(parsed.meta, parsed.body);
  }
  const artifacts: readonly ArtifactContent[] = await Promise.all(
    artifactPaths.map(async (path) => ({ path, text: await readFile(path, "utf8") })),
  );
  const assessments = assessReflection(items, artifacts);
  const reflected = assessments.filter((assessment) => assessment.reflected).length;
  printJson({
    items: assessments,
    counts: { total: assessments.length, reflected, unreflected: assessments.length - reflected },
    artifacts: artifactPaths,
  });
} catch (error) {
  fail(`採用項目の機械照合に失敗した: ${error instanceof Error ? error.message : String(error)}`);
}
