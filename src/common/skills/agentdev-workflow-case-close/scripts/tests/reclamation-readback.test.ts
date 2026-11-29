import { expect, test } from "bun:test";
import { reclaimCloseAcceptanceRecord } from "../src/close_mechanical_steps.ts";
import * as fs from "node:fs";
import * as path from "node:path";

test("a delete that leaves the record behind cannot report reclaimed", () => {
  const io = { exists: () => true, deleteFile: () => {} };
  expect(() => reclaimCloseAcceptanceRecord(io, {
    recordPath: "owned-record.json", terminalOperationCompleted: true,
  })).toThrow(/readback/);
});

test("retained records never invoke deletion", () => {
  const io = { exists: () => true, deleteFile: () => { throw new Error("unexpected deletion"); } };
  expect(reclaimCloseAcceptanceRecord(io, {
    recordPath: "owned-record.json", terminalOperationCompleted: false,
  })).toEqual({ status: "retained", recordPath: "owned-record.json" });
});

test("reclamation reads back the owned record and leaves unrelated resources intact", () => {
  const parent = path.resolve(import.meta.dir, "../../../../../../.agentdev/tmp");
  fs.mkdirSync(parent, { recursive: true });
  const fixture = fs.mkdtempSync(path.join(parent, "reclamation-"));
  const owned = path.join(fixture, "owned.json");
  const unrelated = path.join(fixture, "unrelated.json");
  try {
    fs.writeFileSync(owned, "accepted");
    fs.writeFileSync(unrelated, "keep");
    const io = { exists: fs.existsSync, deleteFile: fs.unlinkSync };
    expect(reclaimCloseAcceptanceRecord(io, { recordPath: owned, terminalOperationCompleted: true }))
      .toEqual({ status: "reclaimed", recordPath: owned });
    expect(fs.readFileSync(unrelated, "utf8")).toBe("keep");
    expect(reclaimCloseAcceptanceRecord(io, { recordPath: owned, terminalOperationCompleted: true }))
      .toEqual({ status: "record-missing", recordPath: owned });
  } finally {
    fs.rmSync(fixture, { recursive: true, force: true });
  }
});
