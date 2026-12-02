import type { PluginCall } from "../../common/tools/agentdev-gh/plugin-runner.ts";

/** GitHub プラグインの取得操作と REST 応答の対応付け。 */
export function codexReadCall(call: PluginCall): PluginCall | null {
  const a = call.args;
  const owner = String(a.owner ?? "");
  const repo = String(a.repo ?? "");
  const root = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  let path: string;
  const params = new URLSearchParams();
  if (call.tool === "search_issues") {
    path = "/search/issues";
    params.set("q", String(a.q));
  } else if (call.tool === "issue_read" && a.method === "get") {
    path = `${root}/issues/${a.issue_number}`;
  } else if (call.tool === "issue_read" && a.method === "get_comments") {
    path = `${root}/issues/${a.issue_number}/comments`;
  } else if (call.tool === "pull_request_read" && a.method === "get") {
    path = `${root}/pulls/${a.pullNumber}`;
  } else if (call.tool === "pull_request_read" && a.method === "get_files") {
    path = `${root}/pulls/${a.pullNumber}/files`;
  } else if (call.tool === "list_issues") {
    path = `${root}/issues`;
    if (a.state !== undefined) params.set("state", String(a.state));
    if (Array.isArray(a.labels) && a.labels.length) params.set("labels", a.labels.join(","));
  } else if (call.tool === "list_releases") {
    path = `${root}/releases`;
  } else if (call.tool === "get_release_by_tag") {
    path = `${root}/releases/tags/${encodeURIComponent(String(a.tag))}`;
  } else return null;
  if (a.page !== undefined) params.set("page", String(a.page));
  if (a.perPage !== undefined) params.set("per_page", String(a.perPage));
  const query = params.toString();
  return { tool: "github_fetch", args: { url: `https://api.github.com${path}${query ? `?${query}` : ""}` } };
}

export function codexReadPayload(call: PluginCall, payload: unknown): unknown {
  if (typeof payload !== "object" || payload === null || !("content" in payload) || typeof payload.content !== "string") throw new Error("invalid GitHub fetch response");
  const data: unknown = JSON.parse(payload.content);
  if (call.tool !== "search_issues") return data;
  if (typeof data !== "object" || data === null || !("items" in data) || !Array.isArray(data.items) || !("incomplete_results" in data) || data.incomplete_results !== false) throw new Error("incomplete GitHub search response");
  return data.items;
}
