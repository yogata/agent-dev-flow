// third-party Skill 宣言ファイル（src/third-party/skills.yaml）の読み込み。
//
// 宣言の妥当性判断（YAML 構文、構造、name と source の検証）の原本は
// src/third-party/lib/skills_declaration.ts（配布側共有実装）であり、本
// モジュールはそれへ委譲する。CLI・Custom Tool・導入検査の 3 面で同一の
// 判断を保証するため、本 package で独自の宣言解析を持たない。
// 空配列（skills: []、skills: のみ）は正常 0 件であり、違反宣言は 1 件でも
// 取得を実行しない（fail-closed）。
//
// 本モジュールが所有するのは宣言ファイルの 2 候補解決とファイル読み込み、
// および原本の検証結果（violations）への変換のみである。


/** 宣言された1つの third-party Skill。 */
export interface DeclaredSkill {
  readonly name: string;
  readonly source: string;
}

/** 宣言ファイルの読み込み結果。 */
export type DeclarationResult =
  | { readonly ok: true; readonly skills: readonly DeclaredSkill[] }
  | { readonly ok: false; readonly detail: string };

import * as fs from "node:fs";
import * as path from "node:path";
import { loadSkillsDeclaration } from "../../../third-party/lib/skills_declaration.ts";

/** 宣言ファイルの解決候補（優先順）: 本体管理 → consumer 管理。 */
const DECLARATION_PATH_CANDIDATES: readonly (readonly string[])[] = [
  ["src", "third-party", "skills.yaml"],
  [".agentdev", "third-party", "skills.yaml"],
];

/**
 * 宣言ファイルパスの2候補解決（Design third-party-skill-management
 * 「宣言ファイルの配置と解決（2候補）」節）。
 *
 * worktree 配下で src/third-party/skills.yaml（本体管理）を優先し、不在時に
 * .agentdev/third-party/skills.yaml（consumer 管理）へフォールバックする。
 * 両候補とも不在の場合は consumer 管理候補のパスを返す（読込時に fail-closed
 * で停止し、cli.ts が両候補の作成案内を表示する）。取得機構の全実行面
 * （Custom Tool の既定解決と cli.ts）は本関数の同一解決を使用する。
 */
export function resolveDeclarationPath(worktree: string): string {
  const candidates = DECLARATION_PATH_CANDIDATES.map((segments) =>
    path.join(worktree, ...segments),
  );
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[candidates.length - 1] as string;
}

/** 宣言ファイルの読み込み。不存在・非 UTF-8・不正スキーマは失敗（fail-closed）。 */
export async function loadDeclaration(declarationPath: string): Promise<DeclarationResult> {
  let file;
  try {
    file = Bun.file(declarationPath);
  } catch (e) {
    return { ok: false, detail: `cannot access declaration file: ${e instanceof Error ? e.message : String(e)}` };
  }
  if (!(await file.exists())) {
    return { ok: false, detail: `declaration file does not exist: ${declarationPath}` };
  }
  let text: string;
  try {
    text = await file.text();
  } catch (e) {
    return { ok: false, detail: `cannot read declaration file: ${e instanceof Error ? e.message : String(e)}` };
  }
  const validated = loadSkillsDeclaration(text);
  if (validated.ok) {
    return {
      ok: true,
      skills: validated.entries.map((entry) => ({ name: entry.name, source: entry.source })),
    };
  }
  const detail = validated.violations.map((violation) => violation.message).join("; ");
  return { ok: false, detail: `declaration is invalid: ${detail}` };
}
