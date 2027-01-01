// agentdev-gh Custom Tool の host 非依存公開スキーマ（Tool 引数の JSON Schema）。
//
// 公開される Tool スキーマは操作契約（contracts.ts）に追従する。operation の
// enum と説明文の操作名列挙は原本テーブル（operation-catalog.ts 経由の
// GH_TOOL_OPERATIONS）から派生し、スキーマと validator の漂流を防ぐ
// （一元化）。OpenCode（plugins/agentdev-gh-tool）と Senpi（src/senpi/tools/）
// の両ホスト接続が本モジュールを参照し、ホスト別にスキーマを複製しない。
// 各 description はフィールドの意味の 1 行要約とし、規則の詳細は README.md へ置く。

import { GH_TOOL_OPERATIONS } from "./contracts.ts";

/** 操作要求の公開スキーマ（JSON Schema）。正の契約は Tool の contracts.ts が所有する。 */
export const AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA = {
  type: "object",
  description:
    "Structured GitHub issue/PR operation request. Operations: " +
    `${GH_TOOL_OPERATIONS.join(", ")}.`,
  properties: {
    operation: {
      type: "string",
      enum: [...GH_TOOL_OPERATIONS],
      description: "Operation name.",
    },
    number: {
      type: "integer",
      minimum: 1,
      description: "Issue/PR number (for comment operations, the parent issue/PR).",
    },
    commentId: {
      type: "string",
      description: "Comment identifier (string) for comment_update / comment_delete.",
    },
    title: { type: "string", description: "Title for issue_create / issue_update / pr_create / pr_update / release_create." },
    body: {
      type: "string",
      description: "Body text for create ops (body or body_file).",
    },
    body_file: {
      type: "string",
      description: "Markdown body file path (UTF-8, no BOM).",
    },
    body_out_file: {
      type: "string",
      description: "Optional body output file for issue_read / pr_read.",
    },
    body_out_dir: {
      type: "string",
      description: "Optional existing body output directory for comment_list.",
    },
    labels: {
      type: "array",
      items: { type: "string" },
      description: "Labels for issue_create, issue_update, issue_list, and pr_list; required for issue_create.",
    },
    role: {
      type: "string",
      enum: ["tracking", "case"],
      description: "Logical issue role for issue_create / issue_list.",
    },
    state: {
      type: "string",
      enum: ["open", "closed"],
      description: "Open/closed filter for issue_list and pr_list.",
    },
    search: {
      type: "string",
      description: "Title search for issue_list and pr_list (tokenized, not substring).",
    },
    reason: { type: "string", enum: ["completed", "not_planned"], description: "Close reason for issue_close." },
    base: { type: "string", description: "Base branch for pr_create." },
    head: { type: "string", description: "Head branch for pr_create." },
    method: { type: "string", enum: ["merge", "squash", "rebase"], description: "Merge method for pr_merge." },
    commitHash: {
      type: "string",
      description: "Merge commit hash for pr_merge (Local implementation only).",
    },
    tagName: {
      type: "string",
      description: "Version tag for release_create / release_read / release_publish.",
    },
    approvalBasis: {
      type: "string",
      description: "Approval for release_publish: 'HITL 質問 ID: <id>、回答の記録参照: <reference>'.",
    },
    prerelease: {
      type: "boolean",
      description: "Make the Release created by release_create a prerelease.",
    },
  },
  required: ["operation"],
  additionalProperties: false,
} as const;
