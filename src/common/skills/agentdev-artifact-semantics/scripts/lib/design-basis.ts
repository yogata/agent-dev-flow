// 設計責務判定（design basis）。
//
// 成果物の意味と工程別正式確定の要件（本コンポーネントの sidecar を正とする）のうち、
// 次の3点を実現する判定器である:
// - 設計責務の成立は独立 Design 文書の存在に一律依存しないこと
// - 独立設計書を必須成果物として採用した場合の欠落検出
// - コードや設定の存在、対応宣言の存在だけを根拠に設計の妥当性を合格としないこと
//
// 採用規約の解決は単一の有効規約解決である。本判定器は独自の規約解決経路を所有せず、
// 採用規約機構の解決器（resolve の公開操作契約）が返す単一の有効規約解決を消費する。
// 解決結果の語彙（adopted / transition-default / unresolvable）を出力へそのまま投影する。
// 移行期デフォルトも同一の解決手順の採用宣言不在時分支から接続する（専用の別手順を作らない）。
//
// 決定的に判定する範囲としない範囲を明確に分離する:
// - 判定する範囲: 設計根拠宣言の存在、宣言参照先成果物の実在、解決結果に基づく
//   根拠の種別（独立設計書 / 代替成果物）と欠落という構造的事実と証拠一覧
// - 判定しない範囲: 設計根拠の確定を表す判定値（confirmed）と設計内容の妥当性そのもの。
//   確定を表す判定値は返さず、正式確定可否の意味判断は Workflow 側が所有する。
//   designValidity は常に not-evaluated-by-this-tool を返す。宣言の存在や参照先成果物の
//   存在を妥当性の合格根拠にしない構造保証である

import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { normalizeArtifactPath } from "./cli_utils.ts";
import { parseRequirementCoverageReport } from "./coverage-report.ts";
import { resolveBasis } from "../../../agentdev-adopted-conventions/scripts/lib/resolve.ts";

export const INDEPENDENT_DESIGN_DIR_PREFIX = "docs/designs/";

export type DesignBasisMissingReason =
  | "no-design-basis-declaration"
  | "declared-artifact-not-found"
  | "alternative-basis-not-allowed-by-conventions";

export interface DesignDeclarationRef {
  readonly file: string;
  readonly line: number;
}

export interface DesignBasisAssessment {
  readonly reqId: string;
  /** 単一の有効規約解決の状態（解決器の出力語彙の投影）。 */
  readonly basis: "adopted" | "transition-default" | "unresolvable";
  readonly independentDesignRequired: boolean;
  readonly alternativeDesignBasisAllowed: boolean;
  readonly independentDesignDeclarations: readonly DesignDeclarationRef[];
  readonly alternativeDesignDeclarations: readonly DesignDeclarationRef[];
  /** 宣言はあるが参照先成果物が実在せず根拠として数えられなかった宣言。 */
  readonly unresolvedDeclarations: readonly DesignDeclarationRef[];
  /** 構造的な根拠が存在しない場合の欠落事実。根拠が存在する場合は出力しない。 */
  readonly missingReason?: DesignBasisMissingReason;
  /** basis が unresolvable（判断留保）のときの解決理由。 */
  readonly reason?: string;
  /** basis が unresolvable（判断留保）のときの schema 検査結果。 */
  readonly issues?: readonly unknown[];
  /**
   * 設計妥当性は本判定器の出力対象外。対応宣言や参照先成果物の
   * 存在を根拠に妥当性を合格としない。妥当性確認は別手続きに属する。
   */
  readonly designValidity: "not-evaluated-by-this-tool";
}

export class DesignBasisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DesignBasisError";
  }
}

function isIndependentDesignArtifact(file: string): boolean {
  return normalizeArtifactPath(file).startsWith(INDEPENDENT_DESIGN_DIR_PREFIX);
}

function artifactExists(root: string, file: string): boolean {
  const normalized = normalizeArtifactPath(file);
  try {
    return statSync(join(root, normalized)).isFile();
  } catch {
    return false;
  }
}

export function assessDesignBasis(
  root: string,
  coverageReportJson: string,
): DesignBasisAssessment {
  const report = parseRequirementCoverageReport(coverageReportJson);
  if (!existsSync(join(root, "docs", "requirements"))) {
    throw new DesignBasisError("現行要件の配置（docs/requirements）が見つからない。--root を確認すること");
  }
  const basis = resolveBasis(root);
  if (basis.basis === "unresolvable") {
    // 判断留保: 解決を実行せず、移行期デフォルトへ自動降格しない。構造的な判定も下さない
    return {
      reqId: report.reqId,
      basis: "unresolvable",
      independentDesignRequired: false,
      alternativeDesignBasisAllowed: false,
      independentDesignDeclarations: [],
      alternativeDesignDeclarations: [],
      unresolvedDeclarations: [],
      reason: basis.reason,
      issues: basis.issues,
      designValidity: "not-evaluated-by-this-tool",
    };
  }
  // 解決結果に基づく機械事実。移行期デフォルトは同一の解決手順の不在時分支が
  // 返す参照点の解釈として、現に実効している運用（現行要件行への design 対応を
  // 原則必須とし、独立 Design 文書の存在を一律の必須条件としない）を反映する。
  // 採用宣言がある場合は、採用された必須成果物の宣言が基準の投影である。
  const requiredArtifactPaths = basis.basis === "adopted"
    ? basis.declarations.requiredArtifacts.map((a) => a.path)
    : [];
  const independentDesignRequired = basis.basis === "transition-default"
    ? true
    : requiredArtifactPaths.some((path) => isIndependentDesignArtifact(path));
  const alternativeDesignBasisAllowed = basis.basis === "transition-default"
    ? true
    : requiredArtifactPaths.some((path) => !isIndependentDesignArtifact(path));

  const designDecls = report.relations.filter((r) => r.role === "design");
  const independentDecls: DesignDeclarationRef[] = [];
  const alternativeDecls: DesignDeclarationRef[] = [];
  const unresolvedDecls: DesignDeclarationRef[] = [];
  for (const decl of designDecls) {
    if (!artifactExists(root, decl.file)) {
      unresolvedDecls.push({ file: decl.file, line: decl.line });
      continue;
    }
    if (isIndependentDesignArtifact(decl.file)) {
      independentDecls.push({ file: decl.file, line: decl.line });
    } else {
      alternativeDecls.push({ file: decl.file, line: decl.line });
    }
  }

  let missingReason: DesignBasisMissingReason | undefined;
  if (independentDecls.length === 0 && alternativeDecls.length === 0) {
    // 宣言は存在するが参照先成果物が実在しない。宣言の存在だけを根拠に合格にしない
    missingReason = unresolvedDecls.length > 0 ? "declared-artifact-not-found" : "no-design-basis-declaration";
  } else if (independentDecls.length === 0 && !alternativeDesignBasisAllowed) {
    missingReason = "alternative-basis-not-allowed-by-conventions";
  }

  return {
    reqId: report.reqId,
    basis: basis.basis,
    independentDesignRequired,
    alternativeDesignBasisAllowed,
    independentDesignDeclarations: independentDecls,
    alternativeDesignDeclarations: alternativeDecls,
    unresolvedDeclarations: unresolvedDecls,
    ...(missingReason !== undefined ? { missingReason } : {}),
    designValidity: "not-evaluated-by-this-tool",
  };
}
