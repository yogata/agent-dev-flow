import { describe, expect, test } from "bun:test";
import { PassThrough } from "node:stream";
import { createCodexStdioTransport } from "../github/codex-stdio-transport.ts";

describe("Codex stdio transport", () => {
  test("transfers the request and returns the host response", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const transport = createCodexStdioTransport(input, output);
    const call = { tool: "issue_read", args: { owner: "owner", repo: "repo", method: "get", issue_number: 1 } };
    const pending = transport.invoke(call);
    expect(JSON.parse(output.read().toString())).toEqual({ type: "plugin_call", id: 1, call: { tool: "github_fetch", args: { url: "https://api.github.com/repos/owner/repo/issues/1" } } });
    input.write(JSON.stringify({ type: "plugin_reply", id: 1, reply: { ok: true, payload: { content: '{"number":1}' } } }) + "\n");
    expect(await pending).toEqual({ ok: true, payload: { number: 1 } });
    input.end();
  });

  test("rejects an unrelated response without retrying", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const transport = createCodexStdioTransport(input, output);
    const pending = transport.invoke({ tool: "issue_write", args: { owner: "owner", repo: "repo", method: "create", title: "t", body: "b", labels: [] } });
    output.read();
    input.write(JSON.stringify({ type: "plugin_reply", id: 2, reply: { ok: true } }) + "\n");
    expect(await pending).toMatchObject({ ok: false, kind: "operation-failed" });
    expect(output.read()).toBeNull();
    input.end();
  });

  test("write result is read back before returning to the engine", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const transport = createCodexStdioTransport(input, output);
    const pending = transport.invoke({ tool: "issue_write", args: { owner: "owner", repo: "repo", method: "create", title: "t", body: "### 対象外\n\n- 本文", labels: [] } });
    const created = JSON.parse(output.read().toString()).call;
    expect(created.tool).toBe("github_create_issue");
    expect(created.args.body).toBe("### 対象外\n\n- 本文");
    input.write(JSON.stringify({ type: "plugin_reply", id: 1, reply: { ok: true, payload: { issue: { issue_number: 42 } } } }) + "\n");
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(JSON.parse(output.read().toString()).call.args.url).toBe("https://api.github.com/repos/owner/repo/issues/42");
    input.write(JSON.stringify({ type: "plugin_reply", id: 2, reply: { ok: true, payload: { content: '{"number":42}' } } }) + "\n");
    expect(await pending).toEqual({ ok: true, payload: { number: 42 } });
    input.end();
  });

  test("reassembles a response sent in multiple chunks", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const transport = createCodexStdioTransport(input, output);
    const pending = transport.invoke({ tool: "issue_read", args: { owner: "owner", repo: "repo", method: "get", issue_number: 1 } });
    output.read();
    const message = JSON.stringify({ type: "plugin_reply", id: 1, reply: { ok: true, payload: { content: JSON.stringify({ body: "日本語".repeat(1000) }) } } });
    for (let i = 0; i < message.length; i += 200) input.write(JSON.stringify({ type: "plugin_reply_chunk", id: 1, chunk: message.slice(i, i + 200), final: i + 200 >= message.length }) + "\n");
    expect(await pending).toEqual({ ok: true, payload: { body: "日本語".repeat(1000) } });
    input.end();
  });

  test("rejects a call outside the plugin tool face without an exchange", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const transport = createCodexStdioTransport(input, output);
    const reply = await transport.invoke({ tool: "release_create", args: { owner: "owner", repo: "repo" } });
    expect(reply).toEqual({ ok: false, kind: "operation-unsupported", error: "unsupported plugin call: release_create" });
    expect(output.read()).toBeNull();
    input.end();
  });

  test("passes through a host unsupported reply without retrying", async () => {
    const input = new PassThrough();
    const output = new PassThrough();
    const transport = createCodexStdioTransport(input, output);
    const pending = transport.invoke({ tool: "issue_read", args: { owner: "owner", repo: "repo", method: "get", issue_number: 1 } });
    output.read();
    input.write(JSON.stringify({ type: "plugin_reply", id: 1, reply: { ok: false, kind: "operation-unsupported", error: "plugin does not provide the tool" } }) + "\n");
    expect(await pending).toEqual({ ok: false, kind: "operation-unsupported", error: "plugin does not provide the tool" });
    expect(output.read()).toBeNull();
    input.end();
  });
});
