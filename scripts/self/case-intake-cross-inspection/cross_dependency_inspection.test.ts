// ADF-COVERS(verification): REQ-030-012, REQ-030-013, REQ-030-014, REQ-061-029, REQ-061-030, REQ-061-031, REQ-061-057, REQ-061-058, REQ-061-059
//
// 横断依存検査エンジン（case-open STEP-5 / case-ready 検証ゲート共有）の回帰テスト。
// TS-001（同一パス重複警告、3 件目継続検出、冪等再実行時の警告再提示）、
// TS-002（共有領域未登録行の重複需要と選択肢提示）、TS-003（警告のみでの
// ready 遷移非阻止、検出源取得不能時の検出不能報告）の機械面を検証する。
// 本テストは実 REQ 行ID を含む fixture を扱うため producer 側非配布領域に配置する。

import { afterAll, describe, expect, test } from "bun:test";
import * as path from "node:path";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { inspectCrossDependencies } from "../../../src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_engine.ts";
import type {
  CrossDependencyInspectionInput,
  CrossDependencyInspectionReport,
} from "../../../src/common/skills/agentdev-workflow-case-open/scripts/lib/cross_dependency_types.ts";

const MARKER = ["ADF", "-", "COVERS"].join("");

// フィクスチャ用の宣言行生成。テストソース内に完成形のマーカー文字列を直接
// 記述すると実リポジトリのコーパス走査で実宣言として誤検出されるため、
// マーカーはパーツ結合経由で組み立てる。
function mdDecl(role: string, ids: string): string {
  return `<!-- ${MARKER}(${role}): ${ids} -->`;
}

function makeInput(overrides: Partial<CrossDependencyInspectionInput>): CrossDependencyInspectionInput {
  return {
    mode: "case-open",
    current_case: {
      case_ref: "#current",
      epic_ref: null,
      is_epic_intake: false,
      artifact_paths: [],
      target_rows: [],
    },
    unclosed_cases: [],
    ...overrides,
  };
}

function run(input: CrossDependencyInspectionInput): CrossDependencyInspectionReport {
  return inspectCrossDependencies(input, () => {
    throw new Error("no file expected");
  });
}

describe("条件 (a): 同一パス重複（TS-001）", () => {
  test("未クローズ Case 2 件（投入中 Case 含む）の同一パス重複を警告する", () => {
    const report = run(makeInput({
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: ["src/shared/module.ts"],
        target_rows: [],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: ["src/shared/module.ts"],
          target_rows: [],
        },
        {
          case_ref: "#102",
          epic_ref: null,
          artifact_paths: ["src/other/module.ts"],
          target_rows: [],
        },
      ],
    }));
    expect(report.ok).toBe(true);
    expect(report.condition_a.count).toBe(1);
    expect(report.condition_a.warnings[0]?.path).toBe("src/shared/module.ts");
    expect(report.condition_a.warnings[0]?.cases).toEqual(["#101", "#current"]);
  });

  test("3 件目の追加で継続検出する", () => {
    const report = run(makeInput({
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: ["src/shared/module.ts"],
        target_rows: [],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: ["src/shared/module.ts"],
          target_rows: [],
        },
        {
          case_ref: "#102",
          epic_ref: null,
          artifact_paths: ["src/shared/module.ts"],
          target_rows: [],
        },
      ],
    }));
    expect(report.condition_a.count).toBe(1);
    expect(report.condition_a.warnings[0]?.cases).toEqual(["#101", "#102", "#current"]);
  });

  test("重複しないパスは警告しない", () => {
    const report = run(makeInput({
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: ["src/a.ts"],
        target_rows: [],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: ["src/b.ts"],
          target_rows: [],
        },
      ],
    }));
    expect(report.condition_a.count).toBe(0);
    expect(report.gate_effect).toBe("none");
  });

  test("パス表記の差を正規化して比較する（バックスラッシュ・./ 付き）", () => {
    const report = run(makeInput({
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: ["src\\shared\\module.ts"],
        target_rows: [],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: ["./src/shared/module.ts"],
          target_rows: [],
        },
      ],
    }));
    expect(report.condition_a.count).toBe(1);
    expect(report.condition_a.warnings[0]?.cases).toEqual(["#101", "#current"]);
  });

  test("同一 Epic 配下のみの重複は Wave 重複前置検出へ委譲し警告しない（REQ-030-014）", () => {
    const report = run(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#child-1",
        epic_ref: "#epic-9",
        is_epic_intake: false,
        artifact_paths: ["src/epic-shared/module.ts"],
        target_rows: [],
      },
      unclosed_cases: [
        {
          case_ref: "#child-2",
          epic_ref: "#epic-9",
          artifact_paths: ["src/epic-shared/module.ts"],
          target_rows: [],
        },
      ],
    }));
    expect(report.condition_a.count).toBe(0);
    expect(report.scan.wave_internal_delegated_paths).toEqual(["src/epic-shared/module.ts"]);
  });

  test("Epic をまたぐ重複は検出対象とする", () => {
    const report = run(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#child-1",
        epic_ref: "#epic-9",
        is_epic_intake: false,
        artifact_paths: ["src/shared/module.ts"],
        target_rows: [],
      },
      unclosed_cases: [
        {
          case_ref: "#child-2",
          epic_ref: "#epic-7",
          artifact_paths: ["src/shared/module.ts"],
          target_rows: [],
        },
      ],
    }));
    expect(report.condition_a.count).toBe(1);
  });
});

describe("条件 (b): 共有領域未登録行の重複需要（TS-002）", () => {
  test("2 Case が同一共有領域の未登録行を含む場合、未登録行と選択肢を報告する", () => {
    const files: Record<string, string> = {
      "catalog.md": [
        "# catalog",
        "",
        "- REQ-900-001: 登録済み",
        "- REQ-900-010..REQ-900-012: 登録済み範囲",
      ].join("\n"),
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-002"],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: [],
          target_rows: ["REQ-900-002", "REQ-900-011"],
        },
      ],
      shared_areas: [
        {
          area_id: "catalog",
          display_name: "共有カタログ",
          kind: "req-row-list",
          file_paths: ["catalog.md"],
        },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    expect(report.condition_b.length).toBe(1);
    const area = report.condition_b[0];
    expect(area?.case_count).toBe(2);
    const current = area?.demand_cases.find((c) => c.case_ref === "#current");
    const other = area?.demand_cases.find((c) => c.case_ref === "#101");
    // 登録済みの REQ-900-001 / 範囲展開された REQ-900-011 は需要とならない
    expect(current?.unregistered_rows).toEqual(["REQ-900-002"]);
    expect(other?.unregistered_rows).toEqual(["REQ-900-002"]);
    expect(report.hitl_options.length).toBe(3);
    expect(report.hitl_options[0]).toContain("先行整備 Case の切り出し提案");
    expect(report.hitl_options[1]).toContain("既存 Case への登録責務の割り当て");
    expect(report.hitl_options[2]).toContain("このまま並行投入");
  });

  test("対応宣言領域（宣言行）を登録状態として読み取る", () => {
    const files: Record<string, string> = {
      "decls.md": [
        "# declarations",
        "",
        mdDecl("implementation", "REQ-900-001, REQ-900-002"),
        mdDecl("verification", "REQ-900-003"),
      ].join("\n"),
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-001", "REQ-900-003", "REQ-900-004"],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: [],
          target_rows: ["REQ-900-004"],
        },
      ],
      shared_areas: [
        {
          area_id: "decl-area",
          display_name: "対応宣言領域",
          kind: "adf-covers-declarations",
          file_paths: ["decls.md"],
        },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    const area = report.condition_b[0];
    expect(area?.demand_cases.length).toBe(2);
    const current = area?.demand_cases.find((c) => c.case_ref === "#current");
    // 宣言済みの 001〜003 は需要とならず、未宣言の 004 のみ需要となる
    expect(current?.unregistered_rows).toEqual(["REQ-900-004"]);
  });

  test("索引等の緩い形式（本文中の言及）を登録状態として読み取る", () => {
    const files: Record<string, string> = {
      "index.md": "| [REQ-900-001](req-900.md) | title |\n| [REQ-900-002](req-900.md) | title |\n",
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-001", "REQ-900-005"],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: [],
          target_rows: ["REQ-900-005"],
        },
      ],
      shared_areas: [
        {
          area_id: "index",
          display_name: "索引",
          kind: "req-row-mentions",
          file_paths: ["index.md"],
        },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    const area = report.condition_b[0];
    const current = area?.demand_cases.find((c) => c.case_ref === "#current");
    expect(current?.unregistered_rows).toEqual(["REQ-900-005"]);
  });
});

describe("4役割宣言と sidecar 対応関係の受理（TS-001 該当部・TS-009）", () => {
  test("decision を含む4役割の宣言行がすべて登録状態として受理される", () => {
    const files: Record<string, string> = {
      "decls.md": [
        "# declarations",
        "",
        mdDecl("decision", "REQ-900-001"),
        mdDecl("design", "REQ-900-002"),
        mdDecl("implementation", "REQ-900-003"),
        mdDecl("verification", "REQ-900-004"),
      ].join("\n"),
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-001", "REQ-900-002", "REQ-900-003", "REQ-900-004", "REQ-900-005"],
      },
      unclosed_cases: [],
      shared_areas: [
        {
          area_id: "decl-area",
          display_name: "対応宣言領域",
          kind: "adf-covers-declarations",
          file_paths: ["decls.md"],
        },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    const area = report.condition_b[0];
    expect(area?.case_count).toBe(1);
    const current = area?.demand_cases.find((c) => c.case_ref === "#current");
    // 4役割の宣言済み行は需要とならず、未宣言の 005 のみ需要となる（decision 0件は不合格として扱われない）
    expect(current?.unregistered_rows).toEqual(["REQ-900-005"]);
    expect(report.ok).toBe(true);
    expect(report.gate_effect).toBe("none");
  });

  test("sidecar 対応関係ファイル（role キー配下の ID 列挙）を登録状態として読み取る", () => {
    const files: Record<string, string> = {
      "traceability/component-a.yaml": [
        "component: component-a",
        "decision:",
        "  docs/decisions/DEC-900.md:",
        "    - REQ-900-001",
        "design:",
        "  docs/designs/x.md:",
        "    - REQ-900-002",
        "implementation:",
        "  src/x.ts:",
        "    - REQ-900-003",
        "verification:",
        "  scripts/x.test.ts:",
        "    - REQ-900-004",
      ].join("\n"),
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-001", "REQ-900-002", "REQ-900-003", "REQ-900-004", "REQ-900-005"],
      },
      unclosed_cases: [],
      shared_areas: [
        {
          area_id: "sidecar",
          display_name: "sidecar 対応関係",
          kind: "adf-covers-declarations",
          file_paths: ["traceability/component-a.yaml"],
        },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    const area = report.condition_b[0];
    const current = area?.demand_cases.find((c) => c.case_ref === "#current");
    // role キー配下の 4役割分の登録行は需要とならず、未登録の 005 のみ需要となる
    expect(current?.unregistered_rows).toEqual(["REQ-900-005"]);
  });

  test("inline 宣言と sidecar 対応関係を同一領域の複数ファイルとして統合して読み取る", () => {
    const files: Record<string, string> = {
      "producer/decs.md": [
        mdDecl("implementation", "REQ-900-001"),
        mdDecl("design", "REQ-900-002"),
      ].join("\n"),
      "traceability/component-a.yaml": [
        "component: component-a",
        "verification:",
        "  scripts/x.test.ts:",
        "    - REQ-900-003",
      ].join("\n"),
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-001", "REQ-900-002", "REQ-900-003", "REQ-900-004"],
      },
      unclosed_cases: [],
      shared_areas: [
        {
          area_id: "decl-area",
          display_name: "対応宣言領域",
          kind: "adf-covers-declarations",
          file_paths: ["producer/decs.md", "traceability/component-a.yaml"],
        },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    const area = report.condition_b[0];
    const current = area?.demand_cases.find((c) => c.case_ref === "#current");
    // inline（001, 002）と sidecar（003）の双方が登録済み、未登録は 004 のみ
    expect(current?.unregistered_rows).toEqual(["REQ-900-004"]);
    expect(area?.file_results.length).toBe(2);
  });

  test("policy の optional 登録行を登録状態として受理する（policy・sidecar 領域の機械面）", () => {
    const files: Record<string, string> = {
      "traceability/policy.yaml": [
        "verification:",
        "  default: required",
        "  optional:",
        "    - REQ-900-001",
      ].join("\n"),
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-001", "REQ-900-002"],
      },
      unclosed_cases: [],
      shared_areas: [
        {
          area_id: "policy",
          display_name: "検証スコープポリシー",
          kind: "adf-covers-declarations",
          file_paths: ["traceability/policy.yaml"],
        },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    const area = report.condition_b[0];
    const current = area?.demand_cases.find((c) => c.case_ref === "#current");
    // policy に明示登録された 001 は登録済み、未登録の 002 のみ需要となる
    expect(current?.unregistered_rows).toEqual(["REQ-900-002"]);
  });
});

describe("検出不能報告と非阻止（TS-003）", () => {
  test("共有領域実ファイルの読取失敗時、比較を省略せず検出不能として報告する", () => {
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-002"],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: [],
          target_rows: ["REQ-900-002"],
        },
      ],
      shared_areas: [
        {
          area_id: "catalog",
          display_name: "共有カタログ",
          kind: "req-row-list",
          file_paths: ["missing.md"],
        },
      ],
    }), () => {
      throw new Error("ENOENT: no such file");
    });
    expect(report.detection_unavailable.length).toBe(1);
    expect(report.detection_unavailable[0]?.source).toBe("shared-area-file");
    expect(report.detection_unavailable[0]?.ref).toBe("missing.md");
    // 読取失敗を空の登録状態で捏代わりに需要計算しない
    expect(report.condition_b[0]?.demand_cases).toEqual([]);
    expect(report.condition_b[0]?.file_results[0]?.read_ok).toBe(false);
  });

  test("呼出側で観測した検出源取得失敗（Issue 取得失敗等）を検出不能として報告する", () => {
    const report = run(makeInput({
      source_failures: [
        { source: "unclosed-cases", ref: "issue-list", reason: "issue_list failed" },
      ],
    }));
    expect(report.detection_unavailable.length).toBe(1);
    expect(report.detection_unavailable[0]?.source).toBe("unclosed-cases");
  });

  test("警告検出時も報告は ok でありゲート遷移判定に影響しない（ready 遷移非阻止の機械面）", () => {
    const report = run(makeInput({
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: ["src/shared/module.ts"],
        target_rows: [],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: ["src/shared/module.ts"],
          target_rows: [],
        },
      ],
    }));
    expect(report.ok).toBe(true);
    expect(report.condition_a.count).toBe(1);
    expect(report.gate_effect).toBe("none");
  });
});

describe("冪等再実行時の警告再提示（TS-001）", () => {
  test("同一入力から同一の報告を返す", () => {
    const files: Record<string, string> = {
      "catalog.md": "- REQ-900-001: 登録済み\n",
    };
    const input = makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: ["src/shared/module.ts"],
        target_rows: ["REQ-900-002"],
      },
      unclosed_cases: [
        {
          case_ref: "#101",
          epic_ref: null,
          artifact_paths: ["src/shared/module.ts"],
          target_rows: ["REQ-900-002"],
        },
      ],
      shared_areas: [
        {
          area_id: "catalog",
          display_name: "共有カタログ",
          kind: "req-row-list",
          file_paths: ["catalog.md"],
        },
      ],
    });
    const read = (rel: string): string => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    };
    const first = inspectCrossDependencies(input, read);
    const second = inspectCrossDependencies(input, read);
    expect(second).toEqual(first);
    expect(first.condition_a.count).toBe(1);
    expect(first.condition_b[0]?.case_count).toBe(2);
  });
});

describe("CLI（実行形態・REQ-060 準拠はバッチ fixture テストで検証）", () => {
  test("入力形式エラー時は終了コード 1 で stderr に報告する", () => {
    const result = Bun.spawnSync([
      process.execPath,
      path.join("src", "common", "skills", "agentdev-workflow-case-open", "scripts", "src", "inspect_cross_dependencies.ts"),
    ], {
      cwd: path.resolve(import.meta.dir, "..", "..", ".."),
      stdout: "pipe",
      stderr: "pipe",
    });
    expect(result.exitCode).toBe(1);
    expect(new TextDecoder().decode(result.stderr)).toContain("--input is required");
  });
});

describe("報告 kind と registered_rows のファイル単位（条件 (b)）", () => {
  // 期待値は入力の宣言から導出する（修正後の実装の出力から逆算しない）。
  test("読取成功と読取失敗の領域の両方で condition_b[] の各要素が入力の kind を持つ", () => {
    const files: Record<string, string> = {
      "catalog.md": "- REQ-900-001: 登録済み\n",
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-002"],
      },
      shared_areas: [
        { area_id: "ok-area", display_name: "読取成功領域", kind: "req-row-list", file_paths: ["catalog.md"] },
        { area_id: "ng-area", display_name: "読取失敗領域", kind: "adf-covers-declarations", file_paths: ["missing.md"] },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    expect(report.condition_b.length).toBe(2);
    const okArea = report.condition_b.find((d) => d.area_id === "ok-area");
    const ngArea = report.condition_b.find((d) => d.area_id === "ng-area");
    expect(okArea?.kind).toBe("req-row-list");
    expect(okArea?.file_results[0]?.read_ok).toBe(true);
    expect(ngArea?.kind).toBe("adf-covers-declarations");
    expect(ngArea?.file_results[0]?.read_ok).toBe(false);
    expect(ngArea?.demand_cases).toEqual([]);
  });

  test("registered_rows は当該ファイルから読み取った ID のみであり領域和集合を複写しない", () => {
    const files: Record<string, string> = {
      "a.md": "- REQ-900-001: a のみ\n",
      "b.md": "- REQ-900-002: b のみ\n",
    };
    const report = inspectCrossDependencies(makeInput({
      mode: "case-ready",
      current_case: {
        case_ref: "#current",
        epic_ref: null,
        is_epic_intake: false,
        artifact_paths: [],
        target_rows: ["REQ-900-001", "REQ-900-002"],
      },
      shared_areas: [
        { area_id: "two-files", display_name: "二文件領域", kind: "req-row-list", file_paths: ["a.md", "b.md"] },
      ],
    }), (rel) => {
      const content = files[rel];
      if (content === undefined) throw new Error(`missing fixture: ${rel}`);
      return content;
    });
    expect(report.condition_b.length).toBe(1);
    const area = report.condition_b[0];
    const rowsByFile = new Map(area?.file_results.map((r) => [r.file_path, r.registered_rows]));
    expect(rowsByFile.get("a.md")).toEqual(["REQ-900-001"]);
    expect(rowsByFile.get("b.md")).toEqual(["REQ-900-002"]);
  });
});

const repoRoot = path.resolve(import.meta.dir, "..", "..", "..");
const cliScriptPath = path.join(
  "src",
  "common",
  "skills",
  "agentdev-workflow-case-open",
  "scripts",
  "src",
  "inspect_cross_dependencies.ts",
);

function spawnCli(inputFile: string, rootDir: string): { exitCode: number; stdout: string; stderr: string } {
  const result = Bun.spawnSync(
    [process.execPath, cliScriptPath, "--input", inputFile, "--root", rootDir],
    { cwd: repoRoot, stdout: "pipe", stderr: "pipe" },
  );
  return {
    exitCode: result.exitCode,
    stdout: new TextDecoder().decode(result.stdout),
    stderr: new TextDecoder().decode(result.stderr),
  };
}

const cliFixtureRoot = mkdtempSync(joinWorktreeTmp("4645-cross-inspection-cli-"));
afterAll(() => rmSync(cliFixtureRoot, { recursive: true, force: true }));

function joinWorktreeTmp(prefix: string): string {
  mkdirSync(path.join(repoRoot, ".agentdev", "tmp"), { recursive: true });
  return mkdtempSync(path.join(repoRoot, ".agentdev", "tmp", prefix));
}

function writeFixture(relativePath: string, content: string): string {
  const absolute = path.join(cliFixtureRoot, relativePath);
  mkdirSync(path.dirname(absolute), { recursive: true });
  writeFileSync(absolute, content, "utf8");
  return absolute;
}

function writeInput(name: string, input: Record<string, unknown>): string {
  const inputFile = path.join(cliFixtureRoot, name);
  writeFileSync(inputFile, JSON.stringify(input), "utf8");
  return inputFile;
}

function cliCurrentCase(): Record<string, unknown> {
  return { case_ref: "#current", epic_ref: null, is_epic_intake: false, artifact_paths: [], target_rows: [] };
}

describe("CLI の形式エラー拒否（shared_areas の要素ごとの検証）", () => {
  test.each([
    { label: "kind 欠落", shared: { area_id: "a", display_name: "a", file_paths: ["x.md"] } },
    { label: "kind 不正", shared: { area_id: "a", display_name: "a", kind: "unknown-kind", file_paths: ["x.md"] } },
    { label: "file_paths 欠落", shared: { area_id: "a", display_name: "a", kind: "req-row-list" } },
    { label: "file_paths 空", shared: { area_id: "a", display_name: "a", kind: "req-row-list", file_paths: [] } },
  ] as const)("不正な共有領域定義（$label）は検査を開始せず終了コード 1 で拒否する", ({ shared }) => {
    const inputFile = writeInput("invalid.json", {
      mode: "case-ready",
      current_case: cliCurrentCase(),
      unclosed_cases: [],
      shared_areas: [shared],
    });
    const result = spawnCli(inputFile, cliFixtureRoot);
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("error:");
  });

  test("正規ファイルを持たないディレクトリ要素は要素ごとの 0 件判定で終了コード 1 で拒否する", () => {
    mkdirSync(path.join(cliFixtureRoot, "empty-dir"), { recursive: true });
    const inputFile = writeInput("empty-dir.json", {
      mode: "case-ready",
      current_case: cliCurrentCase(),
      unclosed_cases: [],
      shared_areas: [
        { area_id: "a", display_name: "a", kind: "req-row-list", file_paths: ["empty-dir"] },
      ],
    });
    const result = spawnCli(inputFile, cliFixtureRoot);
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("no regular files");
  });

  test("正規ファイルを持つディレクトリと空ディレクトリの併記も要素ごとの 0 件判定で拒否する", () => {
    writeFixture("has-one/catalog.md", "- REQ-900-001: 登録済み\n");
    const inputFile = writeInput("mixed-dirs.json", {
      mode: "case-ready",
      current_case: cliCurrentCase(),
      unclosed_cases: [],
      shared_areas: [
        { area_id: "a", display_name: "a", kind: "req-row-list", file_paths: ["has-one", "empty-dir"] },
      ],
    });
    const result = spawnCli(inputFile, cliFixtureRoot);
    expect(result.exitCode).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("no regular files");
  });

  test("shared_areas を欠落した case-open モードの入力は現行どおり受理する", () => {
    const inputFile = writeInput("case-open-no-shared.json", {
      mode: "case-open",
      current_case: cliCurrentCase(),
      unclosed_cases: [],
    });
    const result = spawnCli(inputFile, cliFixtureRoot);
    expect(result.exitCode).toBe(0);
    const report = JSON.parse(result.stdout) as { ok: boolean; condition_b: unknown[] };
    expect(report.ok).toBe(true);
    expect(report.condition_b).toEqual([]);
  });
});

describe("CLI のディレクトリ展開", () => {
  test("ファイルとディレクトリの混在・末尾スラッシュ・バックスラッシュ要素を posix 形式へ展開する", () => {
    writeFixture("file.md", "- REQ-900-001: file のみ\n");
    writeFixture("docs/designs/a.md", "- REQ-900-002: a のみ\n");
    writeFixture("docs/designs/sub/b.md", "- REQ-900-003: b のみ\n");
    writeFixture("extra/other/c.md", "- REQ-900-004: c のみ\n");
    const inputFile = writeInput("expand.json", {
      mode: "case-ready",
      current_case: cliCurrentCase(),
      unclosed_cases: [],
      shared_areas: [
        {
          area_id: "expand",
          display_name: "展開領域",
          kind: "req-row-list",
          file_paths: ["file.md", "docs/designs/", "extra\\other\\"],
        },
      ],
    });
    const result = spawnCli(inputFile, cliFixtureRoot);
    expect(result.exitCode).toBe(0);
    const report = JSON.parse(result.stdout) as {
      ok: boolean;
      condition_b: {
        kind: string;
        file_results: { file_path: string; read_ok: boolean; registered_rows: string[] }[];
      }[];
    };
    expect(report.ok).toBe(true);
    const area = report.condition_b[0];
    expect(area?.kind).toBe("req-row-list");
    expect(area?.file_results.map((r) => r.file_path)).toEqual([
      "docs/designs/a.md",
      "docs/designs/sub/b.md",
      "extra/other/c.md",
      "file.md",
    ]);
    const rowsByFile = new Map(area?.file_results.map((r) => [r.file_path, r.registered_rows]));
    expect(rowsByFile.get("docs/designs/a.md")).toEqual(["REQ-900-002"]);
    expect(rowsByFile.get("docs/designs/sub/b.md")).toEqual(["REQ-900-003"]);
    expect(rowsByFile.get("extra/other/c.md")).toEqual(["REQ-900-004"]);
    expect(rowsByFile.get("file.md")).toEqual(["REQ-900-001"]);
  });
});

const SHARED_AREA_KIND_RE = /\bkind:\s*(req-row-list|adf-covers-declarations|req-row-mentions)\b/;

function extractContextEntry(
  text: string,
  id: string,
): { paths: string[]; kind: string } | null {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.trim() === `- id: ${id}`);
  if (start < 0) return null;
  const paths: string[] = [];
  let kind: string | null = null;
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("  - id:") || (line.length > 0 && !line.startsWith(" "))) break;
    const pathMatch = line.match(/^\s*-\s+"(.+)"\s*$/);
    if (pathMatch?.[1] !== undefined) paths.push(pathMatch[1]);
    const kindMatch = line.match(/^\s*kind:\s*(\S+)\s*$/);
    if (kindMatch?.[1] !== undefined) kind = kindMatch[1];
  }
  return { paths, kind: kind ?? "" };
}

describe("case-ready Workflow Extension の共有領域定義（sidecar 列挙の突合）", () => {
  test("対応関係データの sidecar 列挙がリポジトリの sidecar 一覧（policy を除く）と一致する", () => {
    const extPath = path.join(repoRoot, ".agentdev", "extensions", "skills", "agentdev-workflow-case-ready.yaml");
    const text = readFileSync(extPath, "utf8");
    const kindMatches = text.match(new RegExp(SHARED_AREA_KIND_RE.source, "g"));
    expect(kindMatches?.length).toBe(2);
    const policyEntry = extractContextEntry(text, "shared-area-traceability-policy");
    expect(policyEntry).not.toBeNull();
    expect(policyEntry?.paths).toEqual(["traceability/policy.yaml"]);
    expect(policyEntry?.kind).toBe("req-row-list");
    const corrEntry = extractContextEntry(text, "shared-area-correspondence-data");
    expect(corrEntry).not.toBeNull();
    expect(corrEntry?.kind).toBe("adf-covers-declarations");
    expect(corrEntry?.paths).toContain("docs/designs/");
    expect(corrEntry?.paths).not.toContain("traceability/policy.yaml");
    const enumeratedSidecars = (corrEntry?.paths ?? []).filter((p) => p.startsWith("traceability/")).sort();
    const actualSidecars = readdirSync(path.join(repoRoot, "traceability"), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".yaml") && e.name !== "policy.yaml")
      .map((e) => `traceability/${e.name}`)
      .sort();
    expect(enumeratedSidecars).toEqual(actualSidecars);
  });

  test("case-open の Workflow Extension に kind を持つ context エントリはない", () => {
    const text = readFileSync(
      path.join(repoRoot, ".agentdev", "extensions", "skills", "agentdev-workflow-case-open.yaml"),
      "utf8",
    );
    expect(SHARED_AREA_KIND_RE.test(text)).toBe(false);
  });
});
