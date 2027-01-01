//
// 操作契約の契約テスト。
//
// Design custom-tool-contracts.md が所有する対象操作の境界（22操作カタログ）と、
// 操作カタログの契約整合（副作用分類、継続契約）を完全列挙で固定する。
// 対象外 GitHub 機能（Issue 削除、PR reopen、review、inline review comment、
// assignee、milestone、Projects、lock/unlock、pin/unpin、Release 公開モード付き作成、
// Release 更新・削除等）の追加は列挙固定によって検出される。廃止済みの
// issue_comment（二重モード操作）も禁止対象として固定する。release_publish は
// カタログ内の正規公開操作であり、禁止対象（forbidden リスト）は
// release_update・release_delete を固定する。公開モード付き作成（公開相当の
// 作成要求）はカタログ外の対象外 GitHub 機能として扱われ、22操作完全列挙と
// release_create の公開相当フィールド拒否テストが非包含を検出する。
//


import { describe, expect, test } from "bun:test";
import {
  GH_TOOL_OPERATIONS,
  GH_TOOL_OPERATION_CATALOG,
  issueNumber,
  prNumber,
} from "../contracts.ts";
import {
  AGENTDEV_GH_OPERATION_SPECS,
  AGENTDEV_GH_PUBLIC_CONTRACTS,
  AGENTDEV_GH_TOOL_DESCRIPTION,
  AGENTDEV_GH_TOOL_NAME,
} from "../index.ts";
import {
  GH_TOOL_OPERATION_DEFINITIONS,
  operationDefinition,
  validateOperationInput,
} from "../operation-catalog.ts";
import { AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA } from "../public-schema.ts";

describe("操作カタログ（Design 対象操作との一致）", () => {
  test("22操作カタログを完全列挙で固定する", () => {
    expect([...GH_TOOL_OPERATIONS]).toEqual([
      "issue_create",
      "issue_read",
      "issue_update",
      "issue_close",
      "pr_create",
      "pr_read",
      "pr_merge",
      "pr_changed_files",
      "pr_mergeable",
      "pr_update",
      "pr_close",
      "pr_list",
      "issue_list",
      "issue_reopen",
      "comment_create",
      "comment_list",
      "comment_update",
      "comment_delete",
      "release_create",
      "release_list",
      "release_read",
      "release_publish",
    ]);
  });

  test("22操作カタログは Comment 4操作と pr_update と Release 4操作を含む", () => {
    const catalog = new Set(GH_TOOL_OPERATIONS);
    for (const op of [
      "comment_create",
      "comment_list",
      "comment_update",
      "comment_delete",
      "pr_update",
      "release_create",
      "release_list",
      "release_read",
      "release_publish",
    ]) {
      expect(catalog.has(op as (typeof GH_TOOL_OPERATIONS)[number])).toBe(true);
    }
  });

  test("対象外操作（削除・review・管理系 GitHub 機能・廃止済み issue_comment・Release 更新・削除・公開モード付き作成・pr_reopen・pr_update の base 変更）はカタログへ追加されていない", () => {
    const catalog = new Set<string>(GH_TOOL_OPERATIONS);
    const forbidden = [
      "issue_delete",
      "pr_reopen",
      "pr_review",
      "pr_review_comment",
      "issue_assign",
      "issue_milestone",
      "issue_lock",
      "issue_unlock",
      "issue_pin",
      "issue_unpin",
      "issue_projects",
      "issue_transfer",
      "pr_draft_update",
      "pr_base_update",
      "issue_comment",
      "release_update",
      "release_delete",
    ];
    for (const op of forbidden) {
      expect(catalog.has(op)).toBe(false);
    }
  });

  test("カタログは全操作を重複なく網羅する", () => {
    const catalogOps = GH_TOOL_OPERATION_CATALOG.map((e) => e.operation);
    expect(new Set(catalogOps).size).toBe(GH_TOOL_OPERATIONS.length);
    expect(catalogOps.sort()).toEqual([...GH_TOOL_OPERATIONS].sort());
  });

  test("操作一覧と副作用分類は原本テーブル（operation-catalog）から派生する", () => {
    expect([...GH_TOOL_OPERATIONS]).toEqual(
      GH_TOOL_OPERATION_DEFINITIONS.map((d) => d.operation),
    );
    for (const definition of GH_TOOL_OPERATION_DEFINITIONS) {
      const entry = GH_TOOL_OPERATION_CATALOG.find((e) => e.operation === definition.operation);
      expect(entry).toBeDefined();
      expect(entry?.kind).toBe(definition.kind);
    }
  });

  test("公開スキーマの operation enum と説明文列挙は原本テーブルから派生する", () => {
    const schema = AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA;
    expect(schema.properties.operation.enum).toEqual([...GH_TOOL_OPERATIONS]);
    const description = schema.description;
    for (const op of GH_TOOL_OPERATIONS) {
      expect(description).toContain(op);
    }
  });

  test("ツール説明は全操作を副作用種別ごとに列挙する", () => {
    for (const op of GH_TOOL_OPERATIONS) {
      expect(AGENTDEV_GH_TOOL_DESCRIPTION).toContain(op);
    }
  });

  test("原本テーブルの全定義フィールドが公開スキーマの properties に存在する", () => {
    const schemaProps = new Set(Object.keys(AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA.properties));
    for (const definition of GH_TOOL_OPERATION_DEFINITIONS) {
      for (const field of definition.fields) {
        expect(schemaProps.has(field.name)).toBe(true);
      }
    }
  });

  test("公開スキーマの文字列本文（body）に長さ上限の宣言はなく、20万字の本文もランタイム検証で受理される", () => {
    const bodyProp = AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA.properties.body;
    expect(bodyProp.type).toBe("string");
    for (const limitKey of ["maxLength", "minLength", "pattern"]) {
      expect(limitKey in bodyProp).toBe(false);
    }
    const longBody = "x".repeat(200000);
    const longBodyRaws: readonly Record<string, unknown>[] = [
      { operation: "issue_create", title: "t", body: longBody, labels: ["bug"] },
      { operation: "pr_create", title: "t", body: longBody, base: "main", head: "feature/x" },
      { operation: "comment_create", number: 1, body: longBody },
      { operation: "release_create", tagName: "v1.2.3", title: "t", body: longBody, prerelease: true },
    ];
    for (const raw of longBodyRaws) {
      const spec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === raw.operation);
      if (spec === undefined) throw new Error(`spec missing for operation: ${String(raw.operation)}`);
      expect(spec.validate(raw).ok).toBe(true);
    }
  });

  test("全操作スペックが原本テーブルの操作定義に対応する", () => {
    for (const spec of AGENTDEV_GH_OPERATION_SPECS) {
      expect(operationDefinition(spec.operation)).toBeDefined();
    }
    expect(AGENTDEV_GH_OPERATION_SPECS.length).toBe(GH_TOOL_OPERATION_DEFINITIONS.length);
  });

  test("共通入力検査は原本テーブルの宣言から契約外フィールドを検出する（全操作）", () => {
    for (const definition of GH_TOOL_OPERATION_DEFINITIONS) {
      const raw = { operation: definition.operation, __undeclared_probe__: 1 };
      const outcome = validateOperationInput(definition.operation, raw);
      expect(outcome).not.toBeNull();
      if (outcome !== null) {
        expect(outcome.error.code).toBe("unknown-field");
        expect(outcome.error.field).toBe("__undeclared_probe__");
      }
    }
  });

  test("validateOperationInput は原本テーブルに存在しない操作名を検査しない（specs 登録の専管）", () => {
    expect(validateOperationInput("nonexistent_operation", { operation: "nonexistent_operation" })).toBeNull();
  });

  test("Comment WRITE は side-effect、comment_list は read-only", () => {
    const kindOf = (op: string) =>
      GH_TOOL_OPERATION_CATALOG.find((e) => e.operation === op)?.kind;
    expect(kindOf("comment_create")).toBe("side-effect");
    expect(kindOf("comment_update")).toBe("side-effect");
    expect(kindOf("comment_delete")).toBe("side-effect");
    expect(kindOf("comment_list")).toBe("read-only");
    expect(kindOf("pr_update")).toBe("side-effect");
  });

  test("comment_list の body_out_dir は原本テーブル・公開スキーマ・スペック validator の 3 箇所が同じ任意入力を定義する", () => {
    const definition = operationDefinition("comment_list");
    expect(definition).toBeDefined();
    const declared = definition?.fields.find((f) => f.name === "body_out_dir");
    expect(declared?.required).toBe(false);
    expect(declared?.type).toBe("nonempty-string");
    expect("body_out_dir" in AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA.properties).toBe(true);
    expect(AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA.properties.body_out_dir.type).toBe("string");
    expect(AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA.required).not.toContain("body_out_dir");
    const spec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === "comment_list");
    expect(spec).toBeDefined();
    if (spec !== undefined) {
      expect(spec.validate({ operation: "comment_list", number: 1, body_out_dir: "d" }).ok).toBe(true);
      const rejected = spec.validate({ operation: "comment_list", number: 1, body_out_dir: "" });
      expect(rejected.ok).toBe(false);
      const unknownField = spec.validate({ operation: "comment_list", number: 1, body_out_file: "f.md" });
      expect(unknownField.ok).toBe(false);
      if (!unknownField.ok) expect(unknownField.error.code).toBe("unknown-field");
    }
  });

  test("pr_close は side-effect（読み戻し必須の WRITE）、pr_list は read-only、reopen 操作はカタログに存在しない", () => {
    const entryOf = (op: string) =>
      GH_TOOL_OPERATION_CATALOG.find((e) => e.operation === op);
    expect(entryOf("pr_close")?.kind).toBe("side-effect");
    expect(entryOf("pr_list")?.kind).toBe("read-only");
    expect(new Set<string>(GH_TOOL_OPERATIONS).has("pr_reopen")).toBe(false);
  });

  test("Release 草稿作成は side-effect、Release 一覧読取・読み戻しは read-only、公開は side-effect", () => {
    const kindOf = (op: string) =>
      GH_TOOL_OPERATION_CATALOG.find((e) => e.operation === op)?.kind;
    expect(kindOf("release_create")).toBe("side-effect");
    expect(kindOf("release_list")).toBe("read-only");
    expect(kindOf("release_read")).toBe("read-only");
    expect(kindOf("release_publish")).toBe("side-effect");
  });
});

describe("補助能力の継続契約", () => {
  test("副作用操作は代替なし・継続不可（fail-closed）", () => {
    for (const entry of GH_TOOL_OPERATION_CATALOG) {
      if (entry.kind !== "side-effect") continue;
      expect(entry.contingency.canContinue).toBe(false);
      expect(entry.contingency.fallbacks).toEqual([]);
    }
  });

  test("読み取り操作は代替手段を持ち継続可能", () => {
    const readOnly = GH_TOOL_OPERATION_CATALOG.filter((e) => e.kind === "read-only");
    expect(readOnly.length).toBeGreaterThan(0);
    for (const entry of readOnly) {
      expect(entry.contingency.canContinue).toBe(true);
      expect(entry.contingency.fallbacks.length).toBeGreaterThan(0);
    }
  });

  test("公開契約（AGENTDEV_GH_PUBLIC_CONTRACTS）はカタログと一致する", () => {
    expect(AGENTDEV_GH_PUBLIC_CONTRACTS.length).toBe(GH_TOOL_OPERATION_CATALOG.length);
    for (const pub of AGENTDEV_GH_PUBLIC_CONTRACTS) {
      const entry = GH_TOOL_OPERATION_CATALOG.find((e) => e.operation === pub.operation);
      if (entry === undefined) {
        throw new Error(`catalog entry missing for operation: ${pub.operation}`);
      }
      expect(pub.sideEffect).toBe(entry.kind === "side-effect");
      expect(pub.canContinue).toBe(entry.contingency.canContinue);
      expect(pub.fallbacks).toEqual(entry.contingency.fallbacks);
    }
  });
});

describe("登録構造", () => {
  test("全操作にスペックが定義されている", () => {
    expect(AGENTDEV_GH_OPERATION_SPECS.length).toBe(GH_TOOL_OPERATIONS.length);
    const specOps = AGENTDEV_GH_OPERATION_SPECS.map((s) => s.operation);
    expect(new Set(specOps).size).toBe(GH_TOOL_OPERATIONS.length);
  });

  test("Tool 名と説明が非空で公開されている", () => {
    expect(AGENTDEV_GH_TOOL_NAME).toBe("agentdev_gh");
    expect(AGENTDEV_GH_TOOL_DESCRIPTION.length).toBeGreaterThan(0);
  });

  test("ツール説明と公開スキーマの合計 byte 数が上限以下である（全セッションの入力へ載る定義の大きさの上限）", () => {
    const PUBLIC_DEFINITION_MAX_BYTES = 3300;
    const utf8Bytes = (value: unknown): number => Buffer.byteLength(JSON.stringify(value), "utf8");
    const toolDescriptionBytes = utf8Bytes(AGENTDEV_GH_TOOL_DESCRIPTION);
    const schemaBytes = utf8Bytes(AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA);
    expect(toolDescriptionBytes + schemaBytes).toBeLessThanOrEqual(PUBLIC_DEFINITION_MAX_BYTES);
  });
});

describe("Release 操作の入力契約（公開モード非包含）", () => {
  const specOf = (op: string) => {
    const spec = AGENTDEV_GH_OPERATION_SPECS.find((s) => s.operation === op);
    if (spec === undefined) throw new Error(`spec missing for operation: ${op}`);
    return spec;
  };

  test("release_create は公開相当フィールド（draft、published 等）を含む要求を副作用発生前に拒否する", () => {
    const spec = specOf("release_create");
    for (const extra of ["draft", "published", "publish", "make_latest"]) {
      const raw = {
        operation: "release_create",
        tagName: "v1.2.3",
        title: "t",
        body_file: "b.md",
        prerelease: false,
        [extra]: true,
      };
      const validated = spec.validate(raw);
      expect(validated.ok).toBe(false);
      if (!validated.ok) {
        expect(validated.error.code).toBe("unknown-field");
        expect(validated.error.field).toBe(extra);
      }
    }
  });

  test("release_create の正常要求は受理し、prerelease は boolean で必須", () => {
    const spec = specOf("release_create");
    const ok = spec.validate({
      operation: "release_create",
      tagName: "v1.2.3-rc.1",
      title: "t",
      body_file: "b.md",
      prerelease: true,
    });
    expect(ok.ok).toBe(true);
    // 文字列本文（body）は body_file との排他選択の一方として受理される。
    const okWithStringBody = spec.validate({
      operation: "release_create",
      tagName: "v1.2.3",
      title: "t",
      body: "b",
      prerelease: true,
    });
    expect(okWithStringBody.ok).toBe(true);
    for (const invalid of [
      { operation: "release_create", tagName: "v", title: "t", body_file: "b.md", prerelease: "yes" },
      { operation: "release_create", tagName: "v", title: "t", body_file: "b.md" },
      { operation: "release_create", tagName: "", title: "t", body_file: "b.md", prerelease: true },
      { operation: "release_create", tagName: "v", title: "t", body: "b", body_file: "b.md", prerelease: true },
      { operation: "release_create", tagName: "v", title: "t", body_file: "", prerelease: true },
    ]) {
      expect(spec.validate(invalid).ok).toBe(false);
    }
  });

  test("release_list は引数を受け付けず、release_read は tagName を必須とする", () => {
    expect(specOf("release_list").validate({ operation: "release_list" }).ok).toBe(true);
    expect(specOf("release_list").validate({ operation: "release_list", tagName: "v1" }).ok).toBe(false);
    expect(specOf("release_read").validate({ operation: "release_read", tagName: "v1.2.3" }).ok).toBe(true);
    expect(specOf("release_read").validate({ operation: "release_read" }).ok).toBe(false);
    expect(specOf("release_read").validate({ operation: "release_read", draft: true }).ok).toBe(false);
  });

  test("release_publish は承認根拠を欠く要求を副作用発生前に拒否する（missing-field / invalid-field / unknown-field）", () => {
    const spec = specOf("release_publish");
    const missingTagName = spec.validate({ operation: "release_publish", approvalBasis: "b" });
    expect(missingTagName.ok).toBe(false);
    if (!missingTagName.ok) {
      expect(missingTagName.error.code).toBe("missing-field");
      expect(missingTagName.error.field).toBe("tagName");
    }
    const missingBasis = spec.validate({ operation: "release_publish", tagName: "v1.2.3" });
    expect(missingBasis.ok).toBe(false);
    if (!missingBasis.ok) {
      expect(missingBasis.error.code).toBe("missing-field");
      expect(missingBasis.error.field).toBe("approvalBasis");
    }
    for (const empty of ["", "   "]) {
      const invalid = spec.validate({ operation: "release_publish", tagName: "v1.2.3", approvalBasis: empty });
      expect(invalid.ok).toBe(false);
      if (!invalid.ok) {
        expect(invalid.error.code).toBe("invalid-field");
        expect(invalid.error.field).toBe("approvalBasis");
      }
    }
    const nonString = spec.validate({ operation: "release_publish", tagName: "v1.2.3", approvalBasis: 7 });
    expect(nonString.ok).toBe(false);
  });

  test("release_publish は契約外フィールド（draft、publish、published 等の公開指定フィールド）を含む要求を副作用発生前に拒否する", () => {
    const spec = specOf("release_publish");
    for (const extra of ["draft", "publish", "published", "make_latest", "title", "body", "prerelease"]) {
      const raw = {
        operation: "release_publish",
        tagName: "v1.2.3",
        approvalBasis: "HITL 質問 ID: Q-1、回答の記録参照: Q-1-answer",
        [extra]: true,
      };
      const validated = spec.validate(raw);
      expect(validated.ok).toBe(false);
      if (!validated.ok) {
        expect(validated.error.code).toBe("unknown-field");
        expect(validated.error.field).toBe(extra);
      }
    }
  });

  test("release_publish の正常要求（タグ名と承認根拠）は受理する", () => {
    const spec = specOf("release_publish");
    const ok = spec.validate({
      operation: "release_publish",
      tagName: "v1.2.3",
      approvalBasis: "HITL 質問 ID: Q-1、回答の記録参照: Q-1-answer",
    });
    expect(ok.ok).toBe(true);
  });

  test("release_publish の approvalBasis は HITL 質問 ID と回答の記録参照のペアを解析可能な形式で要求する（形式検査）", () => {
    const spec = specOf("release_publish");
    for (const malformed of [
      "承認した",
      "回答の記録参照: ref のみ",
      "HITL 質問 ID: Q-1 のみ",
      "HITL 質問 ID: Q-1、回答の記録参照",
      "HITL 質問 ID: Q-1、回答の記録参照:   ",
    ]) {
      const invalid = spec.validate({ operation: "release_publish", tagName: "v1.2.3", approvalBasis: malformed });
      expect(invalid.ok).toBe(false);
      if (!invalid.ok) {
        expect(invalid.error.code).toBe("invalid-field");
        expect(invalid.error.field).toBe("approvalBasis");
      }
    }
  });
});

describe("識別番号のブランド型", () => {
  test("issueNumber は正整数のみ受け付ける", () => {
    const one: number = issueNumber(1);
    expect(one).toBe(1);
    expect(() => issueNumber(0)).toThrow();
    expect(() => issueNumber(-3)).toThrow();
    expect(() => issueNumber(1.5)).toThrow();
  });

  test("prNumber は正整数のみ受け付ける", () => {
    const seven: number = prNumber(7);
    expect(seven).toBe(7);
    expect(() => prNumber(0)).toThrow();
    expect(() => prNumber(-1)).toThrow();
  });
});
