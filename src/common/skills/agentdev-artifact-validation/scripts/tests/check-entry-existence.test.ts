import { test, expect, describe } from "bun:test";
import { idExistsInContent, checkIdInFiles } from "../src/check-entry-existence.ts";
import { formatReqId } from "../../../agentdev-req-file-manager/scripts/src/alloc-req-number.ts";

describe("idExistsInContent", () => {
  test("returns true when id is substring of content", () => {
    const id = formatReqId(103n);
    expect(idExistsInContent(id, `${id} is here`)).toBe(true);
  });

  test("returns false when id is absent", () => {
    expect(idExistsInContent(formatReqId(9999n), `${formatReqId(103n)} is here`)).toBe(false);
  });

  test("returns false for partial matches within larger tokens", () => {
    const id = formatReqId(103n);
    expect(idExistsInContent(id, `${id}-001 row`)).toBe(false);
    expect(idExistsInContent(id, `${id}0 row`)).toBe(false);
    expect(idExistsInContent(id, `X${id} row`)).toBe(false);
  });

  test("returns false for empty id, HTML comments, and fenced code blocks", () => {
    const id = formatReqId(103n);
    expect(idExistsInContent("", `${id} is here`)).toBe(false);
    expect(idExistsInContent("   ", `${id} is here`)).toBe(false);
    expect(idExistsInContent(id, `<!-- ${id} -->`)).toBe(false);
    expect(idExistsInContent(id, "```\n" + id + "\n```")).toBe(false);
    expect(idExistsInContent(id, "~~~\n" + id + "\n~~~")).toBe(false);
  });

  test("returns true for body lines between two standalone HTML comments", () => {
    const id = formatReqId(103n);
    const content = `<!-- section marker -->\n| ${id} | title |\n<!-- section end -->`;
    expect(idExistsInContent(id, content)).toBe(true);
  });
});

describe("checkIdInFiles", () => {
  test("ok when id is found in at least one file", () => {
    const id = formatReqId(103n);
    const files = [
      { path: "README.md", content: `# Index\n${id}\n` },
      { path: "other-index.md", content: "Other content" },
    ];
    const result = checkIdInFiles(id, files);
    expect(result.ok).toBe(true);
    expect(result.found).toEqual(["README.md"]);
  });

  test("not ok when id is found in no files", () => {
    const files = [
      { path: "README.md", content: `# Index\n${formatReqId(101n)}\n` },
    ];
    const result = checkIdInFiles(formatReqId(9999n), files);
    expect(result.ok).toBe(false);
    expect(result.found).toEqual([]);
    expect(result.errors).toHaveLength(1);
  });

  test("returns all files where id is found", () => {
    const id = formatReqId(103n);
    const files = [
      { path: "README.md", content: id },
      { path: "index-2.md", content: `${id} here too` },
      { path: "other-index.md", content: "no match" },
    ];
    const result = checkIdInFiles(id, files);
    expect(result.found).toEqual(["README.md", "index-2.md"]);
  });
});
