import type { PluginCall } from "../../common/tools/agentdev-gh/plugin-runner.ts";

export function codexWriteCall(call: PluginCall): PluginCall | null {
  const a = call.args;
  const repository_full_name = `${a.owner}/${a.repo}`;
  switch (call.tool) {
    case "issue_write":
      if (a.method === "create") return { tool: "github_create_issue", args: { repository_full_name, title: a.title, body: a.body, labels: a.labels } };
      if (a.method === "update") return { tool: "github_update_issue", args: { repository_full_name, issue_number: a.issue_number, ...pick(a, ["title", "body", "labels", "state", "state_reason"]) } };
      return null;
    case "create_pull_request": return { tool: "github_create_pull_request", args: { repository_full_name, ...pick(a, ["title", "body", "head", "base"]) } };
    case "update_pull_request": return { tool: "github_update_pull_request", args: { repository_full_name, pr_number: a.pullNumber, ...pick(a, ["title", "body"]) } };
    case "merge_pull_request": return { tool: "github_merge_pull_request", args: { repository_full_name, pr_number: a.pullNumber, merge_method: a.merge_method } };
    case "add_issue_comment": return { tool: "github_add_comment_to_issue", args: { repo_full_name: repository_full_name, pr_number: a.issue_number, comment: a.body } };
    case "update_issue_comment": return { tool: "github_update_issue_comment", args: { repo_full_name: repository_full_name, comment_id: a.comment_id, comment: a.body } };
    default: return null;
  }
}

function pick(a: Readonly<Record<string, unknown>>, keys: string[]): Record<string, unknown> {
  return Object.fromEntries(keys.filter((key) => a[key] !== undefined).map((key) => [key, a[key]]));
}

/** 書込み応答を既存 mapping が解釈するための REST 読取り。 */
export function codexWriteReadback(call: PluginCall, payload: unknown): PluginCall | null {
  if (call.tool === "merge_pull_request") return null;
  if (typeof payload !== "object" || payload === null) throw new Error("write response missing identifiers");
  const a = call.args;
  const result = payload as Record<string, unknown>;
  const issue = typeof result.issue === "object" && result.issue !== null ? result.issue as Record<string, unknown> : result;
  const pull = typeof result.pull_request === "object" && result.pull_request !== null ? result.pull_request as Record<string, unknown> : result;
  const comment = typeof result.comment === "object" && result.comment !== null ? result.comment as Record<string, unknown> : result;
  const repo = `${encodeURIComponent(String(a.owner))}/${encodeURIComponent(String(a.repo))}`;
  let path: string;
  if (call.tool === "issue_write") {
    const number = a.method === "create" ? (issue.issue_number ?? issue.number) : a.issue_number;
    if (typeof number !== "number") throw new Error("write response missing issue number");
    path = `issues/${number}`;
  } else if (call.tool === "create_pull_request" || call.tool === "update_pull_request") {
    const number = call.tool === "create_pull_request" ? pull.number : a.pullNumber;
    if (typeof number !== "number") throw new Error("write response missing pull request number");
    path = `pulls/${number}`;
  } else {
    const id = call.tool === "update_issue_comment" ? a.comment_id : comment.id;
    if (typeof id !== "number") throw new Error("write response missing comment id");
    path = `issues/comments/${id}`;
  }
  return { tool: "github_fetch", args: { url: `https://api.github.com/repos/${repo}/${path}` } };
}
