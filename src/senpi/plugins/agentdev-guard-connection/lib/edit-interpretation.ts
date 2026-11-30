// Senpi 編集操作の意味論解釈（ホスト接続側の編集意味論の解釈集約点）。
//
// マルチホスト正本モデル Design「guard 編集解釈の分離」節に
// 従い、Senpi ホストの編集操作（write/edit/patch 等の対応編集）の入力を、
// 編集意味論種別と意味論パラメータとして解釈して、guard 共通判定
//（src/common/guards/distribution-boundary/）が消費する中間表現へ正準化する。
//
// 入力キーの機械的な変更だけで編集意味論を同一と扱わない（guard 編集解釈の分離）。
// 本解釈レイヤは tool 名が決定する編集意味論種別が要求する意味論パラメータのみを
// 消費する。他の意味論種別のキー（例: full-replace が要求する content）は
// 別の意味論として消費されず、要求パラメータの欠落は検査不能（fail-closed）
// として返す。
//
// Pure: no fs/path/I/O imports; same input => same output.
//
// Senpi 実ランタイムの tool 名・引数形式は Wave 3 の全組合せ試験で確定する。
// 変更点は本モジュールの対応表と解釈のみに局所化する。
//
// 引数の型解析（path/filePath 表記差吸収）は、ホスト接続側が当該ホストの
// 編集操作の意味論を解釈する分離原則に従い、本解釈レイヤが自己所有する
//（OpenCode 接続領域の解析器は参照しない。本接続の OpenCode 接続領域への
// import は 0 件である）。
//
// 検査不能契約（fail-closed）:
// - tool 名は対応表の所有プロパティのみを受理する（prototype 由来の名前は
//   不明 tool 名として拒否する）
// - 各意味論種別が要求する意味論パラメータの欠落・空文字列・不正な型は
//   検査不能（ok: false）とする。解釈できない操作に ok: true を返さない

// ---------------------------------------------------------------------------
// 引数の型解析（Senpi 編集操作の入力）
// ---------------------------------------------------------------------------
//
// `path` は `filePath` の legacy alias であり、存在する場合は優先する。
// 欠落・非文字列・空文字列は undefined として正直に返し、受理判断は
// 本モジュールの解釈契約が行う。

function readPathArg(args: Record<string, unknown>): string | undefined {
  const raw = args["path"] !== undefined ? args["path"] : args["filePath"];
  return typeof raw === "string" && raw.length > 0 ? raw : undefined;
}

function readStringArg(args: Record<string, unknown>, key: string): string | undefined {
  const raw = args[key];
  return typeof raw === "string" && raw.length > 0 ? raw : undefined;
}

function readBooleanArg(args: Record<string, unknown>, key: string): boolean | undefined {
  const raw = args[key];
  return typeof raw === "boolean" ? raw : undefined;
}

export type EditOperationKind =
  | "full-replace"
  | "partial-replace"
  | "patch-apply";

/** tool 名 → 編集意味論種別。対応は本解釈レイヤが単一所有する。 */
const TOOL_SEMANTICS: Readonly<Record<string, EditOperationKind>> = {
  write: "full-replace",
  edit: "partial-replace",
  apply_patch: "patch-apply",
};

export type SenpiEditOperation =
  | {
      readonly kind: "full-replace";
      readonly filePath: string;
      readonly content: string;
    }
  | {
      readonly kind: "partial-replace";
      readonly filePath: string;
      readonly oldString: string;
      readonly newString: string;
      readonly replaceAll: boolean;
    }
  | {
      readonly kind: "patch-apply";
      readonly patchText: string;
    };

export type InterpretationResult =
  | { readonly ok: true; readonly operation: SenpiEditOperation }
  | { readonly ok: false; readonly detail: string };

/** Senpi 編集操作の入力を編集意味論へ解釈する。検査不能（ok: false）は呼出側で fail-closed の拒否として扱う。 */
export function interpretSenpiEditOperation(
  tool: string,
  args: Record<string, unknown>,
): InterpretationResult {
  const semantics = Object.hasOwn(TOOL_SEMANTICS, tool) ? TOOL_SEMANTICS[tool] : undefined;
  if (semantics === undefined) {
    return { ok: false, detail: `unknown edit operation tool name (${tool})` };
  }
  switch (semantics) {
    case "patch-apply": {
      const patchText = readStringArg(args, "patchText");
      if (patchText === undefined) {
        return { ok: false, detail: "patch-apply requires a non-empty string patch text" };
      }
      return { ok: true, operation: { kind: "patch-apply", patchText } };
    }
    case "full-replace": {
      const filePath = readPathArg(args);
      if (filePath === undefined) {
        return { ok: false, detail: "target path is missing, empty, or not a string" };
      }
      const content = readStringArg(args, "content");
      if (content === undefined) {
        return { ok: false, detail: "full-replace requires a non-empty string content" };
      }
      return { ok: true, operation: { kind: "full-replace", filePath, content } };
    }
    case "partial-replace": {
      const filePath = readPathArg(args);
      if (filePath === undefined) {
        return { ok: false, detail: "target path is missing, empty, or not a string" };
      }
      const oldString = readStringArg(args, "oldString");
      if (oldString === undefined) {
        return { ok: false, detail: "partial-replace requires a non-empty string oldString" };
      }
      const newString = readStringArg(args, "newString");
      if (newString === undefined) {
        return { ok: false, detail: "partial-replace requires a non-empty string newString" };
      }
      const replaceAll = readBooleanArg(args, "replaceAll");
      if (replaceAll === undefined) {
        return { ok: false, detail: "partial-replace requires a boolean replaceAll" };
      }
      return { ok: true, operation: { kind: "partial-replace", filePath, oldString, newString, replaceAll } };
    }
  }
}
