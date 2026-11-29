import { test, expect, describe } from "bun:test";
import { checkSingleFile } from "../src/check-frontmatter-consistency.ts";
import { formatReqId } from "../../../agentdev-req-file-manager/scripts/src/alloc-req-number.ts";
import { formatDecisionId } from "../../../agentdev-decision-file-manager/scripts/src/alloc-decision-number.ts";

function reqFile(n: bigint): string { return formatReqId(n) + ".md"; }

describe("checkSingleFile", () => {
  test("ok when REQ filename matches frontmatter id", () => {
    const id = formatReqId(1024n);
    const content = `---
id: ${id}
title: "Test"
created: 2026-01-01
updated: 2026-01-01
---

# Body`;
    const result = checkSingleFile(reqFile(1024n), content, "req");
    expect(result.ok).toBe(true);
    expect(result.issues.filenameNumber).toBe(1024);
    expect(result.issues.frontmatterNumber).toBe(1024);
  });

  test("not ok when REQ filename does not match frontmatter id", () => {
    const mismatchId = formatReqId(1023n);
    const content = `---
id: ${mismatchId}
title: "Mismatch"
---

Body`;
    const result = checkSingleFile(reqFile(1024n), content, "req");
    expect(result.ok).toBe(false);
    expect(result.issues.filenameNumber).toBe(1024);
    expect(result.issues.frontmatterNumber).toBe(1023);
  });

  test("not ok when frontmatter id is missing", () => {
    const content = `---
title: "No id"
---

Body`;
    const result = checkSingleFile(reqFile(1024n), content, "req");
    expect(result.ok).toBe(false);
    expect(result.issues.frontmatterId).toBeNull();
    expect(result.issues.frontmatterNumber).toBeNull();
  });

  test("not ok when frontmatter is entirely missing", () => {
    const content = "# Body without frontmatter";
    const result = checkSingleFile(reqFile(1024n), content, "req");
    expect(result.ok).toBe(false);
    expect(result.issues.frontmatterId).toBeNull();
  });

  test("ok when DEC filename matches frontmatter id (3-digit)", () => {
    const id = formatDecisionId(7n);
    const filename = `${id}.md`;
    const content = `---
id: ${id}
title: "Decision"
---

# Body`;
    const result = checkSingleFile(filename, content, "decision");
    expect(result.ok).toBe(true);
    expect(result.issues.filenameNumber).toBe(7);
    expect(result.issues.frontmatterNumber).toBe(7);
  });

  test("not ok when DEC filename does not match frontmatter id", () => {
    const fileId = formatDecisionId(7n);
    const fmId = formatDecisionId(6n);
    const filename = `${fileId}.md`;
    const content = `---
id: ${fmId}
title: "Mismatch"
---

Body`;
    const result = checkSingleFile(filename, content, "decision");
    expect(result.ok).toBe(false);
    expect(result.issues.filenameNumber).toBe(7);
    expect(result.issues.frontmatterNumber).toBe(6);
  });

  test("DEC requires 3-digit padding (unpadded rejected)", () => {
    const content = `---
id: DEC-${1}
---

Body`;
    const filename = `${formatDecisionId(1n)}.md`;
    const result = checkSingleFile(filename, content, "decision");
    expect(result.ok).toBe(false);
    expect(result.issues.frontmatterNumber).toBeNull();
  });

  test("strips quotes from frontmatter id value", () => {
    const id = formatReqId(1024n);
    const content = `---
id: "${id}"
---

Body`;
    const result = checkSingleFile(reqFile(1024n), content, "req");
    expect(result.ok).toBe(true);
    expect(result.issues.frontmatterId).toBe(id);
  });

  test("rejects zero-padding mismatch between filename and frontmatter id", () => {
    const result = checkSingleFile("REQ-101.md", "---\nid: REQ-0101\n---\n", "req");
    expect(result.ok).toBe(false);
  });

  test("accepts 4-digit DEC filename and id when matching", () => {
    const result = checkSingleFile("DEC-1000.md", "---\nid: DEC-1000\n---\n", "decision");
    expect(result.ok).toBe(true);
  });
});
