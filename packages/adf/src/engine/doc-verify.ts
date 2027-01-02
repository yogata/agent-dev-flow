import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { AdfStore } from "../core/store.ts";

export interface DocVerifyResult {
  passed: boolean;
  checkedCount: number;
  errors: string[];
}

export function verifyTraceDocuments(store: AdfStore): DocVerifyResult {
  const graph = store.loadTraceGraph();
  const markdownNodes = graph.nodes.filter(
    (node) => typeof node.path === "string" && node.path.toLowerCase().endsWith(".md"),
  );

  const errors: string[] = [];

  for (const node of markdownNodes) {
    const relPath = node.path!;
    const absPath = resolve(store.paths.root, relPath);
    if (!existsSync(absPath)) {
      errors.push(`Document "${node.id}" (${relPath}) does not exist.`);
      continue;
    }

    const raw = readFileSync(absPath, { encoding: "utf8" });
    if (raw.startsWith("\uFEFF")) {
      errors.push(`Document "${node.id}" (${relPath}) contains a UTF-8 BOM.`);
      continue;
    }

    if (raw.trim().length === 0) {
      errors.push(`Document "${node.id}" (${relPath}) is empty.`);
      continue;
    }

    const normalized = raw.replace(/\r\n/g, "\n");
    const lines = normalized.split("\n");
    let body = normalized;

    if (lines[0] === "---") {
      const closingIdx = lines.indexOf("---", 1);
      if (closingIdx === -1) {
        errors.push(`Document "${node.id}" (${relPath}) has unclosed YAML frontmatter.`);
        continue;
      }
      const frontmatterLines = lines.slice(1, closingIdx);
      const titleLine = frontmatterLines.find((line) => /^\s*title\s*:/.test(line));
      const titleValue = titleLine ? titleLine.replace(/^\s*title\s*:/, "").trim() : "";
      if (!titleLine || titleValue.length === 0) {
        errors.push(`Document "${node.id}" (${relPath}) frontmatter is missing a non-empty "title" field.`);
      }
      body = lines.slice(closingIdx + 1).join("\n");
    }

    if (!/^#\s+\S/m.test(body)) {
      errors.push(`Document "${node.id}" (${relPath}) is missing a top-level Markdown heading ("# ...").`);
    }
  }

  return {
    passed: errors.length === 0,
    checkedCount: markdownNodes.length,
    errors,
  };
}
