// ADF-COVERS(verification): REQ-002-005
// ADF-COVERS(verification): REQ-007-002, REQ-007-003, REQ-007-005
// ADF-COVERS(implementation): REQ-018-001
// ADF-COVERS(verification): REQ-018-001, REQ-018-002
// ADF-COVERS(verification): REQ-059-004
import { describe, it, expect } from "bun:test";
import * as fs from "fs";
import * as path from "path";
const SCRIPT_DIR = import.meta.dir;
function findRepoRoot(start: string): string {
  let dir = path.resolve(start);
  for (let i = 0; i < 20; i++) {
    if (fs.existsSync(path.join(dir, ".opencode"))) return dir;
    if (fs.existsSync(path.join(dir, "src", "common"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return path.resolve(start);
}
const REPO_ROOT = findRepoRoot(SCRIPT_DIR);
// 入口投影の正は .agents/skills（multi-host-canonical-model Design「投影モデル」節）。
const PROJECTION_TEMPLATES_DIR = path.join(
  REPO_ROOT,
  ".agents",
  "skills",
  "agentdev-workflow-templates",
  "templates",
);
const SOURCE_TEMPLATES_DIR = path.join(
  REPO_ROOT,
  "src",
  "common",
  "skills",
  "agentdev-workflow-templates",
  "templates",
);
// worktree junction 未設定環境では projection に agentdev-workflow-templates が存在しないため src/common/ へ fallback する（REQ-018-001）。
const TEMPLATES_DIR = fs.existsSync(PROJECTION_TEMPLATES_DIR)
  ? PROJECTION_TEMPLATES_DIR
  : SOURCE_TEMPLATES_DIR;
const TEMPLATES_WITH_FRONTMATTER = [
  "issue_desc_feature.md",
  "issue_desc_bug.md",
  "issue_desc_epic.md",
  "issue_desc_child.md",
  "issue_desc_backlog_child.md",
  "issue_desc_backlog_epic.md",
];
const TEMPLATES_WITHOUT_FRONTMATTER = [
  "issue_comment_bug_analysis.md",
  "issue_comment_bug_record.md",
  "issue_comment_feature_implementation.md",
  "issue_comment_feature_technical.md",
  "issue_comment_review_ng.md",
  "issue_comment_update.md",
  "pr_desc.md",
];
function getTemplateFiles(): string[] {
  if (!fs.existsSync(TEMPLATES_DIR)) return [];
  return fs
    .readdirSync(TEMPLATES_DIR)
    .filter((f) => f.endsWith(".md"))
    .sort();
}
function extractFrontmatterKeys(content: string): Set<string> | null {
  const match = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n/);
  if (!match) return null;
  const body = match[1];
  const keys = new Set<string>();
  for (const line of body.split(/\r?\n/)) {
    const kv = line.match(/^([\w-]+)\s*:/);
    if (kv) keys.add(kv[1]);
  }
  return keys;
}
function countRequiredMarkers(content: string): number {
  const markerRe = /<!--\s*【必須】\s*-->/g;
  return (content.match(markerRe) || []).length;
}
const templateFiles = getTemplateFiles();
describe("REQ-0030-005: Template frontmatter required fields and required sections", () => {
  it("template files exist in agentdev-workflow-templates/templates/", () => {
    expect(templateFiles.length).toBeGreaterThan(0);
  });  for (const file of templateFiles) {
    describe(`template: ${file}`, () => {
      const content = fs.readFileSync(path.join(TEMPLATES_DIR, file), "utf-8");
      if (TEMPLATES_WITH_FRONTMATTER.includes(file)) {
        const keys = extractFrontmatterKeys(content);
        it("has frontmatter", () => {
          expect(keys).not.toBeNull();
        });
        if (keys) {
          it("has 'name' field in frontmatter", () => {
            expect(keys.has("name")).toBe(true);
          });
          it("has 'about' field in frontmatter", () => {
            expect(keys.has("about")).toBe(true);
          });
        }
      } else {
        it("has content (non-frontmatter template)", () => {
          expect(content.trim().length).toBeGreaterThan(0);
        });
      }
      it("has at least one <!-- 縲仙ｿ・医・--> marker", () => {
        const count = countRequiredMarkers(content);
        expect(count).toBeGreaterThan(0);
      });
    });
  }
});

describe("req-draft template YAML parseability (TS-003 draft-data contract)", () => {
  const reqDraftPath = path.join(
    REPO_ROOT,
    "src",
    "common",
    "commands",
    "agentdev",
    "templates",
    "req-define",
    "req-draft.md",
  );

  it("req-draft.md exists in the templates directory", () => {
    expect(fs.existsSync(reqDraftPath)).toBe(true);
  });

  it("frontmatter parses as YAML", () => {
    const content = fs.readFileSync(reqDraftPath, "utf-8");
    const fmMatch = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    expect(fmMatch).not.toBeNull();
    expect(() => Bun.YAML.parse(fmMatch![1])).not.toThrow();
  });

  it("# draft-data fenced YAML block parses as YAML", () => {
    const content = fs.readFileSync(reqDraftPath, "utf-8");
    const yamlMatch = content.match(
      /# draft-data\r?\n\r?\n```yaml\r?\n([\s\S]*?)\r?\n```/,
    );
    expect(yamlMatch).not.toBeNull();
    expect(() => Bun.YAML.parse(yamlMatch![1])).not.toThrow();
  });
});

describe("doc_decision template related_reqs initial value (REQ-059-004)", () => {
  const templateCandidates = [
    path.join(REPO_ROOT, "src", "common", "skills", "agentdev-decision-file-manager", "templates", "doc_decision.md"),
    path.join(REPO_ROOT, ".opencode", "skills", "agentdev-decision-file-manager", "templates", "doc_decision.md"),
  ];
  const templatePath = templateCandidates.find((p) => fs.existsSync(p));

  it("declares related_reqs: [] as the initial frontmatter value", () => {
    expect(templatePath).toBeDefined();
    const content = fs.readFileSync(templatePath!, "utf-8");
    const fmMatch = content.match(/^---\s*\n([\s\S]*?)\n---\s*\n/);
    expect(fmMatch).not.toBeNull();
    const relatedReqLine = fmMatch![1]
      .split("\n")
      .find((l) => /^related_reqs:/.test(l));
    expect(relatedReqLine).toBe("related_reqs: []");
  });
});
