// agentdev-gh Custom Tool の host 非依存公開スキーマ（Tool 引数の JSON Schema）。
//
// 公開される Tool スキーマは操作契約（contracts.ts）に追従する。operation の
// enum と説明文の操作名列挙は原本テーブル（operation-catalog.ts 経由の
// GH_TOOL_OPERATIONS）から派生し、スキーマと validator の漂流を防ぐ
// （一元化）。OpenCode（plugins/agentdev-gh-tool）と Senpi（src/senpi/tools/）
// の両ホスト接続が本モジュールを参照し、ホスト別にスキーマを複製しない。

import { GH_TOOL_OPERATIONS } from "./contracts.ts";

/** 操作要求の公開スキーマ（JSON Schema）。正の契約は Tool の contracts.ts が所有する。 */
export const AGENTDEV_GH_REQUEST_PROPERTY_SCHEMA = {
  type: "object",
  description:
    "Structured GitHub issue/PR operation request. See the agentdev_gh operation contract " +
    `(${GH_TOOL_OPERATIONS.join(", ")}). ` +
    "Tracking-issue operations expose the logical role; physical label mapping " +
    "is applied inside the tool. Tracking-issue kind and non-terminal state are held in the issue body " +
    "standard structure, not accepted or derived by the tool. Comments are a shared logical resource " +
    "of issues and pull requests, identified by commentId (public type: string). Side-effect operations " +
    "are verified by read-back before success is returned (fail-closed). Release operations are " +
    "GitHub-connected only; release_create creates a draft Release and has no publish mode in its " +
    "input contract (publish requires separate explicit user approval). Publishing an approved draft " +
    "is release_publish with tagName and approvalBasis required (fail-closed input contract; only the " +
    "draft flag is changed).",
  properties: {
    operation: {
      type: "string",
      enum: [...GH_TOOL_OPERATIONS],
      description: "Operation name from the agentdev_gh operation catalog.",
    },
    number: {
      type: "integer",
      minimum: 1,
      description:
        "Issue/PR (or local issue) number. comment_create/comment_list use the parent issue or PR number. " +
        "pr_create accepts it as the explicit target identification (target Case/Issue number); the Local " +
        "implementation requires it and rejects a request without it before any side effect, while the " +
        "GitHub implementation accepts it but does not use it for target resolution (the target is " +
        "identified by the head branch, a declared exception).",
    },
    commentId: {
      type: "string",
      description: "Comment identifier for comment_update / comment_delete (public type: string).",
    },
    title: { type: "string", description: "Title for issue_create / issue_update / pr_create / pr_update / release_create." },
    body_file: {
      type: "string",
      description:
        "Required for the 7 body-bearing write operations (issue_create, issue_update, pr_create, pr_update, " +
        "comment_create, comment_update, release_create): path of the UTF-8 (no BOM) text file holding the Markdown " +
        "body. The body is read by the tool engine and never accepted as a string argument; requests containing a " +
        "string body field are rejected as unknown fields before any side effect. The path must resolve inside the " +
        "worktree root of the execution context, or under .agentdev/tmp/ of the main repo root.",
    },
    body_out_file: {
      type: "string",
      description:
        "Optional for issue_read and pr_read: output path for the read body. When specified, the body is normalized " +
        "to LF, saved as UTF-8 (no BOM), and the success result carries the output path and the sha256 of the written " +
        "content instead of the full body. The file is not auto-deleted by the tool; collection is the caller's duty.",
    },
    body_out_dir: {
      type: "string",
      description:
        "Optional for comment_list: output directory for comment bodies. When specified, each comment is written as " +
        "{commentId}.md in the directory, normalized to LF and saved as UTF-8 (no BOM), and each success item carries " +
        "the commentId, createdAt, updatedAt, url, the output file path, and the sha256 of the written content " +
        "instead of the full body. The directory must already exist (it is never created) and must resolve inside the " +
        "worktree root of the execution context, or under .agentdev/tmp/ of the main repo root. When omitted, the " +
        "full body is included in the success result as before.",
    },
    labels: {
      type: "array",
      items: { type: "string" },
      description:
        "Labels accepted by issue_create, issue_update, issue_list, and pr_list; required for issue_create. Tracking-axis labels are managed by the tool.",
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
      description:
        "Server-side title search for issue_list and pr_list; pushed to the GitHub search API (search/issues, in:title, tokenized match — not a substring filter).",
    },
    reason: { type: "string", enum: ["completed", "not_planned"], description: "Close reason for issue_close." },
    base: { type: "string", description: "Base branch for pr_create." },
    head: { type: "string", description: "Head branch for pr_create." },
    method: { type: "string", enum: ["merge", "squash", "rebase"], description: "Merge method for pr_merge." },
    commitHash: {
      type: "string",
      description:
        "Optional merge commit hash for pr_merge (required by the Local implementation for verification; ignored by the GitHub implementation).",
    },
    tagName: {
      type: "string",
      description: "Existing version tag name for release_create / release_read / release_publish (tag↔Release correspondence).",
    },
    approvalBasis: {
      type: "string",
      description:
        "Required for release_publish. Non-empty basis of the publication approval recording the approving " +
        "HITL question id and its recorded answer reference in the structured form " +
        "'HITL 質問 ID: <id>、回答の記録参照: <reference>'. Requests lacking the required pair are rejected " +
        "before any side effect (fail-closed).",
    },
    prerelease: {
      type: "boolean",
      description: "Create the draft Release as a prerelease for release_create (RC tags require true).",
    },
  },
  required: ["operation"],
  additionalProperties: false,
} as const;
