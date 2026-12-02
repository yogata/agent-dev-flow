import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";
import type { PluginCall, PluginTransport, PluginTransportReply } from "../../common/tools/agentdev-gh/plugin-runner.ts";
import { codexReadCall, codexReadPayload } from "./codex-plugin-reads.ts";
import { codexWriteCall, codexWriteReadback } from "./codex-plugin-writes.ts";

interface HostMessage {
  type?: unknown;
  id?: unknown;
  chunk?: unknown;
  final?: unknown;
  reply?: unknown;
}

function isHostMessage(v: unknown): v is HostMessage {
  return typeof v === "object" && v !== null;
}

/** Codex がプラグイン呼出しを仲介するための標準入出力接続。 */
export function createCodexStdioTransport(input: Readable, output: Writable): PluginTransport {
  const lines = createInterface({ input, crlfDelay: Infinity });
  const replies = lines[Symbol.asyncIterator]();
  let sequence = 0;
  async function exchange(call: PluginCall): Promise<PluginTransportReply> {
    const id = ++sequence;
    output.write(`${JSON.stringify({ type: "plugin_call", id, call })}\n`);
    let chunks = "";
    let response: unknown;
    for (;;) {
      const line = await replies.next();
      if (line.done) return { ok: false, kind: "operation-failed", error: "Codex plugin response stream closed" };
      const item: unknown = JSON.parse(line.value);
      if (!isHostMessage(item)) return { ok: false, kind: "operation-failed", error: "invalid Codex plugin response" };
      if (item.type !== "plugin_reply_chunk") { response = item; break; }
      if (item.id !== id || typeof item.chunk !== "string" || typeof item.final !== "boolean") return { ok: false, kind: "operation-failed", error: "invalid Codex plugin response chunk" };
      chunks += item.chunk;
      if (item.final) { response = JSON.parse(chunks); break; }
    }
    if (!isHostMessage(response) || response.type !== "plugin_reply" || response.id !== id) {
      return { ok: false, kind: "operation-failed", error: "invalid Codex plugin response" };
    }
    const reply = isHostMessage(response.reply) ? response.reply : null;
    if (reply !== null && reply.ok === true && Object.hasOwn(reply, "payload")) {
      return { ok: true, payload: reply.payload };
    }
    if (reply !== null && reply.ok === false && typeof reply.error === "string" &&
      (reply.kind === "plugin-unavailable" || reply.kind === "operation-unsupported" || reply.kind === "operation-failed")) {
      return { ok: false, kind: reply.kind, error: reply.error };
    }
    return { ok: false, kind: "operation-failed", error: "invalid Codex plugin response" };
  }
  return {
    async invoke(call): Promise<PluginTransportReply> {
      try {
        const readCall = codexReadCall(call);
        const writeCall = codexWriteCall(call);
        if (!readCall && !writeCall) return { ok: false, kind: "operation-unsupported", error: `unsupported plugin call: ${call.tool}` };
        const reply = await exchange((readCall ?? writeCall)!);
        if (!reply.ok) return reply;
        if (readCall && reply.ok) return { ok: true, payload: codexReadPayload(call, reply.payload) };
        const readback = codexWriteReadback(call, reply.payload);
        if (!readback) return reply;
        const readbackReply = await exchange(readback);
        if (!readbackReply.ok) return { ok: false, kind: "operation-failed", error: `write result could not be read back: ${readbackReply.error}` };
        return { ok: true, payload: codexReadPayload({ tool: "readback", args: {} }, readbackReply.payload) };
      } catch {
        return { ok: false, kind: "operation-failed", error: "Codex plugin response could not be read" };
      }
    },
  };
}
