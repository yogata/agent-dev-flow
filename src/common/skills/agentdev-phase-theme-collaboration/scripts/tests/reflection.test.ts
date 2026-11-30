import { describe, expect, test } from "bun:test";
import { buildReceivedRecord, parseReceivedRecordText } from "../lib/received-record.ts";
import { digestBody, receiveReturnInput } from "../lib/receive.ts";
import {
  adoptedItemsFromReceivedRecord,
  assessReflection,
  deriveReceivedPhaseState,
  normalizeReflectionLines,
  priorDigestsFromReceivedRecord,
  type ArtifactContent,
} from "../lib/reflection.ts";
import type { ReceivedRecordMeta } from "../lib/schema.ts";

const RECEIVED_BODY = `## E-001: 採用した案

採用した案の本文です。

## E-002: 未採用の案

未採用の案の本文です。
`;

function metaOf(adoptionBasis: "user-explicit" | "decision" | null): Pick<ReceivedRecordMeta, "adoptionBasis"> {
  return { adoptionBasis };
}

describe("受領・採用・反映の3状態分離（deriveReceivedPhaseState）", () => {
  test("未受領・受領のみ・採用判断あり未反映・反映済みの4状態を区別する", () => {
    expect(deriveReceivedPhaseState(null, false)).toBe("not-received");
    expect(deriveReceivedPhaseState(metaOf(null), false)).toBe("received-only");
    expect(deriveReceivedPhaseState(metaOf(null), true)).toBe("received-only");
    expect(deriveReceivedPhaseState(metaOf("user-explicit"), false)).toBe("adopted-not-reflected");
    expect(deriveReceivedPhaseState(metaOf("decision"), false)).toBe("adopted-not-reflected");
    expect(deriveReceivedPhaseState(metaOf("user-explicit"), true)).toBe("reflected");
  });

  test("受領記録だけでは採用済みと扱えない（採用根拠の不在を機械判定する）", () => {
    const state = deriveReceivedPhaseState(metaOf(null), false);
    expect(state === "adopted-not-reflected" || state === "reflected").toBe(false);
  });

  test("採用判断があっても反映が未完了なら反映済みと扱えない", () => {
    expect(deriveReceivedPhaseState(metaOf("user-explicit"), false)).not.toBe("reflected");
  });
});

describe("受領記録からの照合対象の構築（adoptedItemsFromReceivedRecord）", () => {
  test("採用根拠のある受領のエントリを照合対象にし、digest を再算出する", () => {
    const items = adoptedItemsFromReceivedRecord(metaOf("user-explicit"), RECEIVED_BODY);
    expect(items.map((item) => item.id)).toEqual(["E-001", "E-002"]);
    expect(items[0]?.bodyDigest).toBe(digestBody("採用した案の本文です。"));
  });

  test("採用根拠のない受領（全エントリ不採用）は照合対象 0 件", () => {
    expect(adoptedItemsFromReceivedRecord(metaOf(null), RECEIVED_BODY)).toEqual([]);
  });
});

describe("受領記録から構築した重複判定表（priorDigestsFromReceivedRecord）", () => {
  test("受領本文からエントリごとの digest 表を再構築し、戻り入力の digest 計算と一致する", () => {
    const table = priorDigestsFromReceivedRecord("received/2026-10-18-THEME-001.md", RECEIVED_BODY);
    expect(table.kind).toBe("received-record-digests");
    expect(table.label).toBe("received/2026-10-18-THEME-001.md");
    expect(table.digests.get("E-001\u0000採用した案")).toBe(digestBody("採用した案の本文です。"));
    expect(table.digests.get("E-002\u0000未採用の案")).toBe(digestBody("未採用の案の本文です。"));
  });

  test("受領記録の実ファイル様式（frontmatter + 本文）から構築した判定表で同一本文の再投入が重複検出される", () => {
    const record = buildReceivedRecord({
      receivedAt: "2026-10-18T09:00:00.000Z",
      theme: "THEME-001",
      purpose: "外部検討の受領",
      provenance: "user-provided",
      adoptionBasis: "user-explicit",
      body: RECEIVED_BODY,
    });
    const parsed = parseReceivedRecordText(record.content, record.fileName);
    const table = priorDigestsFromReceivedRecord(record.fileName, parsed.body);
    const second = receiveReturnInput(RECEIVED_BODY, [], table, null);
    expect(second.counts.detectedDuplicate).toBe(2);
    expect(second.entries.find((entry) => entry.id === "E-001")?.disposition).toBe("detected-duplicate");
  });
});

describe("正規化（normalizeReflectionLines）", () => {
  test("行末の空白と空行を除去し、行頭のインデントを保持する", () => {
    const lines = normalizeReflectionLines("  行A  \n\n行B\n");
    expect(lines).toEqual(["  行A", "行B"]);
  });
});

describe("採用項目と正規成果物の機械照合（assessReflection・未反映部分のみの再実行）", () => {
  const ITEM_A_BODY = "案Aの本文1行目です。\n案Aの本文2行目です。";
  const ITEM_B_BODY = "案Bの本文です。";
  const items = adoptedItemsFromReceivedRecord(
    metaOf("user-explicit"),
    `## E-001: 案A\n\n${ITEM_A_BODY}\n\n## E-002: 案B\n\n${ITEM_B_BODY}\n`,
  );

  test("項目本文の実質行が成果物にすべて含まれるとき reflected になる", () => {
    const artifact: ArtifactContent = {
      path: "docs/requirements/REQ-XXX.md",
      text: "# 要件\n\n案Aの本文1行目です。\n案Aの本文2行目です。\n案Bの本文です。\n",
    };
    const assessments = assessReflection(items, [artifact]);
    expect(assessments.map((assessment) => assessment.reflected)).toEqual([true, true]);
    expect(assessments[0]?.reflectedPath).toBe("docs/requirements/REQ-XXX.md");
  });

  test("同一入力の再実行（全項目反映済み）では適用対象が 0 件になる", () => {
    const artifact: ArtifactContent = {
      path: "docs/requirements/REQ-XXX.md",
      text: "案Aの本文1行目です。\n案Aの本文2行目です。\n案Bの本文です。\n",
    };
    const assessments = assessReflection(items, [artifact]);
    expect(assessments.every((assessment) => assessment.reflected)).toBe(true);
  });

  test("部分反映後に中断した状態からの再開では未反映の項目だけが適用対象になる", () => {
    const artifact: ArtifactContent = {
      path: "docs/requirements/REQ-XXX.md",
      text: "# 要件\n\n案Aの本文1行目です。\n案Aの本文2行目です。\n",
    };
    const assessments = assessReflection(items, [artifact]);
    const unreflected = assessments.filter((assessment) => !assessment.reflected);
    expect(assessments.find((assessment) => assessment.id === "E-001")?.reflected).toBe(true);
    expect(unreflected.map((assessment) => assessment.id)).toEqual(["E-002"]);
  });

  test("1行でも成果物に含まれない行があれば未反映とする（部分一致を反映済みとしない）", () => {
    const artifact: ArtifactContent = {
      path: "docs/requirements/REQ-XXX.md",
      text: "案Aの本文1行目です。\n",
    };
    const assessments = assessReflection(items.filter((item) => item.id === "E-001"), [artifact]);
    expect(assessments[0]?.reflected).toBe(false);
    expect(assessments[0]?.reflectedPath).toBeNull();
  });

  test("インデント差（ネスト構造の変更）は意味のある差として未反映に計上する", () => {
    const artifact: ArtifactContent = {
      path: "docs/requirements/REQ-XXX.md",
      text: "  案Bの本文です。\n",
    };
    const assessments = assessReflection(items.filter((item) => item.id === "E-002"), [artifact]);
    expect(assessments[0]?.reflected).toBe(false);
  });

  test("複数の成果物が一致するときは入力順の先頭を報告する（決定的）", () => {
    const first: ArtifactContent = { path: "docs/a.md", text: "案Bの本文です。\n" };
    const second: ArtifactContent = { path: "docs/b.md", text: "案Bの本文です。\n" };
    const assessments = assessReflection(items.filter((item) => item.id === "E-002"), [first, second]);
    expect(assessments[0]?.reflectedPath).toBe("docs/a.md");
  });
});

