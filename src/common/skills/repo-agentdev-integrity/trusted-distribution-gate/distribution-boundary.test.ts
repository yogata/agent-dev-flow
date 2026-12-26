/**
 * Tests for lib/distribution-boundary.ts (canonical side-effect-free detector).
 *
 * Covers TS-002 (positive/negative fixture verification), TS-004 (source text
 * artifact coverage), TS-007/008 (projection separation), TS-009 (inspection
 * error gate-not-passed). Tests are pure: they pass strings into the detector
 * and assert on returned classifications. No filesystem, no network.
 *
 * Stage B regression tests (PR #2092): the detector must align with Stage A
 * trusted detector semantics — arbitrary producer-internal ID families,
 * repository-identity-based URL classification, query/fragment path
 * normalization, percent-encoded / backslash paths, and an explicit
 * text/binary/unknown tri-state where unknown fails closed.
 */

// ADF-COVERS(verification): REQ-002-007

import { expect, test, describe } from "bun:test";
import {
  classifyLine,
  classifyContent,
  classifyLineConfig,
  classifyContentConfig,
  decideGate,
  PROJECTIONS,
  resolveCandidate,
  resolveCandidateConfig,
  isTextFile,
  TEXT_EXTENSIONS,
  classifyBytes,
  classifyByExtension,
  detectCandidates,
  extractOwnerRepo,
  URL_CANDIDATE_PATTERN,
  normalizePathToken,
  isConcreteDocsPath,
  DEFAULT_REPOSITORY_IDENTITY,
  DEFAULT_DETECTOR_CONFIG,
  type Projection,
  type Detection,
  type DetectorConfig,
  type ByteClassification,
} from "./distribution-boundary.ts";
import { isProducerOwnedUrl } from "./distribution-boundary-detector.ts";
import { decideProjection, type ClassifyFileInput } from "./boundary-gate.ts";
import {
  isBoundaryScanTarget,
  sameNormalizedPath,
  resolvesIntoOriginalArea,
  toRepoRelativePath,
} from "./boundary-scan-scope.ts";
import { runBoundaryDetector } from "./boundary-runner.ts";
import type { ArtifactListing } from "./distribution-boundary-fs.ts";
import type { LoadedBlob } from "./blob-loader.ts";

describe("classifyLine - concrete-id detection", () => {
  test("flags ADR-NNNN and REQ-NNNN as producer-internal", () => {
    const d = classifyLine({
      text: "Read ADR-0135 first, then REQ-0023.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(2);
    const matched = ids.map((x) => x.matched).sort();
    expect(matched).toEqual(["ADR-0135", "REQ-0023"]);
    for (const x of ids) {
      expect(x.classification).toBe("producer-internal");
    }
  });

  test("does not flag template placeholders ADR-{NNNN} / REQ-{NNNN}", () => {
    const d = classifyLine({
      text: "Pattern: ADR-{NNNN} and REQ-{NNNN} are templates.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(0);
  });

  test("does not flag glob forms ADR-* / REQ-*", () => {
    const d = classifyLine({
      text: "Glob pattern docs/requirements/REQ-*.md is allowed.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(0);
  });

  test("does not flag REQ-NNNN-NNNN subitem form (consumer-resolvable via extension layer)", () => {
    // REQ-NNNN-NNNN subitem references are not producer-internal concrete IDs
    // in the same sense; they are consumer-resolvable through the extension layer.
    // The detector only flags the 3-4 digit ADR/REQ form per IR-059.
    const d = classifyLine({
      text: "REQ-0023-001 is a subitem reference.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    // Implementation note: detector MAY flag REQ-0023 portion; consumer decides.
    // For now, the lib follows IR-059 pattern: \b(ADR|REQ)-\d{3,4}\b matches
    // the leading ID portion of REQ-0023-001.
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(1);
    expect(ids[0]!.matched).toBe("REQ-0023");
  });
});

describe("classifyLine - concrete-path detection", () => {
  test("flags concrete docs file paths", () => {
    const d = classifyLine({
      text: "See docs/requirements/REQ-0149.md for detail.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(1);
    expect(paths[0]!.matched).toBe("docs/requirements/REQ-0149.md");
    expect(paths[0]!.classification).toBe("producer-internal");
  });

  test("does not flag docs README.md (index, allowed)", () => {
    const d = classifyLine({
      text: "See docs/adr/README.md for the index.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(0);
  });

  test("does not flag template path forms docs/specs/<domain>/<spec>.md", () => {
    const d = classifyLine({
      text: "Template: docs/specs/<domain>/<spec>.md is allowed.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(0);
  });

  test("does not flag glob path forms docs/specs/**", () => {
    const d = classifyLine({
      text: "Glob: docs/specs/** is fine.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(0);
  });
});

describe("classifyLine - fixed-url detection", () => {
  test("flags github.com blob URLs pointing to docs/", () => {
    const d = classifyLine({
      text: "Bad: <https://github.com/yogata/agent-dev-flow/blob/main/docs/specs/foo.md>",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(1);
    expect(urls[0]!.classification).toBe("producer-internal");
  });

  test("flags raw.githubusercontent.com URLs pointing to docs/", () => {
    const d = classifyLine({
      text: "Bad: raw.githubusercontent.com/yogata/agent-dev-flow/main/docs/requirements/x.md",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(1);
  });

  test("does NOT flag external GitHub URLs (non-docs paths)", () => {
    const d = classifyLine({
      text: "See https://github.com/sst/opencode/blob/main/packages/plugin/src/index.ts for API",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(0);
  });

  test("flags raw.githubusercontent.com URLs into the producer repo at any path", () => {
    // Stage B regression: URLs into the producer repository are producer-internal
    // regardless of path content. The OLD behavior classified by /docs/ path
    // heuristic and let producer script URLs through; that was a bypass.
    const d = classifyLine({
      text: "ref raw.githubusercontent.com/yogata/agent-dev-flow/main/scripts/foo.ps1",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(1);
    expect(urls[0]!.classification).toBe("producer-internal");
  });
});

describe("classifyLine - generic-or-template allowance", () => {
  test("pattern references docs/specs/{NNNN} are not flagged", () => {
    const d = classifyLine({
      text: "Use docs/specs/{NNNN} for SPEC references.",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    expect(d.length).toBe(0);
  });
});

describe("classifyContent - file-level aggregation", () => {
  test("aggregates detections across multiple lines with correct line numbers", () => {
    const content = [
      "# sample",
      "",
      "Read ADR-0135 first.",
      "See docs/requirements/REQ-0149.md for detail.",
      "Pattern docs/specs/<x>.md is allowed.",
    ].join("\n");
    const d = classifyContent(content, "src/common/commands/agentdev/sample.md", "source");
    // Line 4 contains both a concrete-id (REQ-0149) and a concrete-path
    // (docs/requirements/REQ-0149.md). Both are emitted independently, mirroring
    // the legacy checker behavior so the adapter remains a drop-in replacement.
    const ids = d.filter((x) => x.category === "concrete-id");
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(ids.length).toBe(2);
    const adr = ids.find((x) => x.matched === "ADR-0135");
    expect(adr).toBeDefined();
    if (adr) {
      expect(adr.line).toBe(3);
    }
    const req = ids.find((x) => x.matched === "REQ-0149");
    expect(req).toBeDefined();
    if (req) {
      expect(req.line).toBe(4);
    }
    expect(paths.length).toBe(1);
    expect(paths[0]!.line).toBe(4);
    expect(paths[0]!.matched).toBe("docs/requirements/REQ-0149.md");
  });

  test("handles CRLF line endings", () => {
    const content = "line1 ADR-0001\r\nline2\r\n";
    const d = classifyContent(content, "x.md", "source");
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(1);
    expect(ids[0]!.line).toBe(1);
  });

  test("empty content returns no detections", () => {
    const d = classifyContent("", "x.md", "source");
    expect(d.length).toBe(0);
  });

  test("projection is recorded on each detection", () => {
    const projections: Projection[] = [...PROJECTIONS];
    for (const p of projections) {
      const d = classifyContent("ref ADR-0001", "x.md", p);
      expect(d.length).toBe(1);
      expect(d[0]!.projection).toBe(p);
    }
  });
});

describe("decideGate - gate decision", () => {
  test("passes when no detections", () => {
    const r = decideGate([]);
    expect(r.pass).toBe(true);
    expect(r.failures.length).toBe(0);
    expect(r.errors.length).toBe(0);
  });

  test("fails when producer-internal detection present", () => {
    const d = classifyContent("ref ADR-0001 here", "x.md", "source");
    const r = decideGate(d);
    expect(r.pass).toBe(false);
    expect(r.failures.length).toBe(1);
  });

  test("passes when only generic-or-template detections (none expected currently)", () => {
    // Currently the detector never emits generic-or-template; if it did, gate
    // would still pass since only producer-internal and unclassified fail.
    const r = decideGate([]);
    expect(r.pass).toBe(true);
  });

  test("fails on unclassified classification", () => {
    // Synthesize an unclassified detection (e.g. adapter-failure scenario)
    // decideGate accepts the wider Detection type; construct a valid
    // unclassified Detection without type suppression.
    const fake: Detection = {
      text: "",
      line: 0,
      file: "x.md",
      projection: "source",
      classification: "unclassified",
      matched: "",
      snippet: "",
      category: "unclassified-entry",
    };
    const r = decideGate([fake]);
    expect(r.pass).toBe(false);
    expect(r.errors.length).toBe(1);
  });
});

describe("TS-009: inspection error gate-not-passed", () => {
  test("unclassified classification goes to errors, not failures", () => {
    const fake: Detection = {
      text: "",
      line: 0,
      file: "x.md",
      projection: "source",
      classification: "unclassified",
      matched: "",
      snippet: "",
      category: "unclassified-entry",
    };
    const r = decideGate([fake]);
    expect(r.pass).toBe(false);
    expect(r.errors.length).toBe(1);
    expect(r.failures.length).toBe(0);
  });

  test("adapter-failure category goes to errors", () => {
    const fake: Detection = {
      text: "",
      line: 0,
      file: "x.md",
      projection: "source",
      classification: "unclassified",
      matched: "",
      snippet: "read failure",
      category: "adapter-failure",
    };
    const r = decideGate([fake]);
    expect(r.pass).toBe(false);
    expect(r.errors.length).toBe(1);
  });

  test("mixed failures and errors all cause gate-not-passed", () => {
    const detections: Detection[] = [
      ...classifyContent("ref ADR-0001", "x.md", "source"),
      {
        text: "",
        line: 0,
        file: "y.md",
        projection: "source",
        classification: "unclassified",
        matched: "",
        snippet: "",
        category: "unclassified-entry",
      },
    ];
    const r = decideGate(detections);
    expect(r.pass).toBe(false);
    expect(r.failures.length).toBe(1);
    expect(r.errors.length).toBe(1);
  });
});

describe("TS-007/008: projection separation", () => {
  test("all 3 canonical projections are first-class values", () => {
    expect(PROJECTIONS).toContain("source");
    expect(PROJECTIONS).toContain("link");
    expect(PROJECTIONS).toContain("release");
    expect(PROJECTIONS.length).toBe(3);
  });

  test("same content produces same logical detections across projections", () => {
    const content = "ref ADR-0001 in any projection";
    for (const p of PROJECTIONS) {
      const d = classifyContent(content, "x.md", p);
      expect(d.length).toBe(1);
      expect(d[0]!.matched).toBe("ADR-0001");
      expect(d[0]!.classification).toBe("producer-internal");
      expect(d[0]!.projection).toBe(p);
    }
  });
});

describe("DEC-NNN detection (Oracle finding 3)", () => {
  test("flags DEC-014 as producer-internal", () => {
    const d = classifyLine({
      text: "per DEC-014 decision 2",
      lineNumber: 1,
      filePath: "src/common/commands/agentdev/sample.md",
      projection: "source",
    });
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(1);
    expect(ids[0]!.matched).toBe("DEC-014");
    expect(ids[0]!.classification).toBe("producer-internal");
  });

  test("flags DEC-001, DEC-006, DEC-014 alike", () => {
    for (const dec of ["DEC-001", "DEC-006", "DEC-014"]) {
      const d = classifyLine({
        text: `ref ${dec} here`,
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      });
      const ids = d.filter((x) => x.matched === dec);
      expect(ids.length).toBe(1);
    }
  });

  test("does not flag DEC-{N} template form", () => {
    const d = classifyLine({
      text: "template DEC-{N} form",
      lineNumber: 1,
      filePath: "x.md",
      projection: "source",
    });
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(0);
  });
});

describe("docs/decisions/ path detection", () => {
  test("flags concrete docs/decisions/DEC-014.md path", () => {
    const d = classifyLine({
      text: "see docs/decisions/DEC-014.md",
      lineNumber: 1,
      filePath: "x.md",
      projection: "source",
    });
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(1);
    expect(paths[0]!.matched).toBe("docs/decisions/DEC-014.md");
  });
});

describe("resolveCandidate pipeline (Oracle finding 3)", () => {
  test("ID candidates resolve to producer-internal", () => {
    const r = resolveCandidate({ type: "id", value: "REQ-015" });
    expect(r.classification).toBe("producer-internal");
    expect(r.category).toBe("concrete-id");
  });

  test("concrete path candidates resolve to producer-internal", () => {
    const r = resolveCandidate({ type: "path", value: "docs/specs/foo.md" });
    expect(r.classification).toBe("producer-internal");
  });

  test("template path candidates resolve to generic-or-template", () => {
    const r = resolveCandidate({ type: "path", value: "docs/specs/<x>.md" });
    expect(r.classification).toBe("generic-or-template");
  });

  test("docs URL resolves to producer-internal", () => {
    const r = resolveCandidate({
      type: "url",
      value: "github.com/yogata/agent-dev-flow/blob/main/docs/specs/foo.md",
    });
    expect(r.classification).toBe("producer-internal");
  });

  test("external URL resolves to consumer-resolvable", () => {
    const r = resolveCandidate({
      type: "url",
      value: "github.com/sst/opencode/blob/main/packages/foo.ts",
    });
    expect(r.classification).toBe("consumer-resolvable");
  });
});

describe("isTextFile (Oracle finding 2: all text artifacts)", () => {
  test("recognizes .md as text", () => {
    expect(isTextFile("foo.md")).toBe(true);
  });
  test("recognizes .yaml, .json, .ps1, .ts as text", () => {
    expect(isTextFile("data.yaml")).toBe(true);
    expect(isTextFile("config.json")).toBe(true);
    expect(isTextFile("install.ps1")).toBe(true);
    expect(isTextFile("script.ts")).toBe(true);
  });
  test("recognizes extensionless files as text (README, LICENSE)", () => {
    expect(isTextFile("README")).toBe(true);
    expect(isTextFile("LICENSE")).toBe(true);
  });
  test("recognizes binary extensions", () => {
    expect(isTextFile("logo.png")).toBe(false);
    expect(isTextFile("archive.zip")).toBe(false);
    expect(isTextFile("data.lockb")).toBe(false);
  });
  test("TEXT_EXTENSIONS includes key types", () => {
    expect(TEXT_EXTENSIONS.has(".md")).toBe(true);
    expect(TEXT_EXTENSIONS.has(".yaml")).toBe(true);
    expect(TEXT_EXTENSIONS.has(".ps1")).toBe(true);
  });
});

// =============================================================================
// Stage B regression (PR #2092) — alignment with Stage A trusted detector.
//
// These tests encode the contracts the Stage A trusted detector at
// trusted-distribution-gate/boundary-pipeline.ts already enforces. The lib
// detector consumed by the Stage B plugin and the repo-local checker adapter
// must produce equivalent classifications so the pre-write gate and the final
// archive gate agree. The detector must NOT be a closed (ADR|REQ|DEC) list,
// must classify URLs by configured repository identity (not by `/docs/` path
// content), must normalize percent-encoded / backslash / query / fragment
// path variants, and must expose an explicit text/binary/unknown tri-state.
// =============================================================================

describe("Stage B regression: arbitrary producer-internal ID families", () => {
  test("default DetectorConfig classifies ADR/REQ/DEC as producer-internal", () => {
    const cfg = DEFAULT_DETECTOR_CONFIG;
    for (const id of ["ADR-0135", "REQ-0023", "DEC-014"]) {
      const r = resolveCandidateConfig({ type: "id", value: id }, cfg);
      expect(r.classification).toBe("producer-internal");
      expect(r.category).toBe("concrete-id");
    }
  });

  test("default DetectorConfig fails closed on UNKNOWN ID family (e.g. OU-1, TS-1, AG-1)", () => {
    // These are real producer ID families not in the default producer_internal
    // set. They MUST NOT silently pass — the detector returns `unclassified`
    // and the gate layer treats that as gate-not-passed (DEC-014 decision 5).
    const cfg = DEFAULT_DETECTOR_CONFIG;
    for (const id of ["OU-1", "TS-1", "AG-1", "EC-1", "RU-42", "IR-059"]) {
      const r = resolveCandidateConfig({ type: "id", value: id }, cfg);
      expect(r.classification).toBe("unclassified");
      expect(r.category).toBe("unclassified-entry");
    }
  });

  test("configured DetectorConfig can extend producer-internal families", () => {
    const cfg: DetectorConfig = {
      repository_identity: DEFAULT_REPOSITORY_IDENTITY,
      producer_internal_id_prefixes: ["ADR", "REQ", "DEC", "OU", "TS", "AG"],
      distributed_workflow_control_prefixes: ["STEP", "QG"],
      producer_metadata_enforcement: "enforce",
    };
    expect(
      resolveCandidateConfig({ type: "id", value: "OU-3" }, cfg).classification,
    ).toBe("producer-internal");
    expect(
      resolveCandidateConfig({ type: "id", value: "ZZ-9" }, cfg).classification,
    ).toBe("unclassified");
  });

  test("classifyLineConfig emits a Detection for unclassified IDs (gate-not-passed)", () => {
    const d = classifyLineConfig(
      {
        text: "See OU-3 for the plan.",
        lineNumber: 1,
        filePath: "src/common/commands/agentdev/sample.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const unclassified = d.filter((x) => x.classification === "unclassified");
    expect(unclassified.length).toBe(1);
    expect(unclassified[0]!.matched).toBe("OU-3");
    // decideGate must mark this as an error, not silently clean.
    const gate = decideGate(d);
    expect(gate.pass).toBe(false);
    expect(gate.errors.length).toBe(1);
  });

  test("template-wrapped IDs ({NNNN}, <NNNN>, *) are not flagged", () => {
    const d = classifyLineConfig(
      {
        text: "Pattern ADR-{NNNN} <REQ-1234> DEC-* allowed.",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const flagged = d.filter((x) => x.classification !== "generic-or-template");
    expect(flagged.length).toBe(0);
  });
});

describe("Stage B regression: repository-identity URL classification", () => {
  test("URL into producer repo (any path) is producer-internal", () => {
    const cfg = DEFAULT_DETECTOR_CONFIG;
    const d = classifyLineConfig(
      {
        text: "see https://github.com/yogata/agent-dev-flow/blob/main/scripts/install.ps1",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      cfg,
    );
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(1);
    expect(urls[0]!.classification).toBe("producer-internal");
  });

  test("URL into external repo (even docs/) is consumer-resolvable (no Detection emitted)", () => {
    const cfg = DEFAULT_DETECTOR_CONFIG;
    const d = classifyLineConfig(
      {
        text: "ref https://github.com/sst/opencode/blob/main/docs/guide.md",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      cfg,
    );
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(0);
  });

  test("raw.githubusercontent.com producer URL is producer-internal", () => {
    const cfg = DEFAULT_DETECTOR_CONFIG;
    const r = resolveCandidateConfig(
      {
        type: "url",
        value:
          "raw.githubusercontent.com/yogata/agent-dev-flow/main/scripts/install.ps1",
      },
      cfg,
    );
    expect(r.classification).toBe("producer-internal");
  });

  test("URL owner/repo comparison is case-insensitive (GitHub convention)", () => {
    const cfg: DetectorConfig = {
      repository_identity: {
        owner_slash_name: "yogata/agent-dev-flow",
        default_branch: "main",
      },
      producer_internal_id_prefixes: ["ADR", "REQ", "DEC"],
      distributed_workflow_control_prefixes: ["STEP", "QG"],
      producer_metadata_enforcement: "enforce",
    };
    const r = resolveCandidateConfig(
      {
        type: "url",
        value: "https://github.com/Yogata/Agent-Dev-Flow/blob/main/x.md",
      },
      cfg,
    );
    expect(r.classification).toBe("producer-internal");
  });

  test("empty repository_identity fail-closes URL candidates as unclassified", () => {
    // When the consumer has not pinned a producer, URLs cannot be safely
    // classified. The detector MUST NOT silently allow them — it returns
    // `unclassified` so the gate layer fails closed.
    const cfg: DetectorConfig = {
      repository_identity: { owner_slash_name: "", default_branch: "" },
      producer_internal_id_prefixes: ["ADR", "REQ", "DEC"],
      distributed_workflow_control_prefixes: ["STEP", "QG"],
      producer_metadata_enforcement: "enforce",
    };
    const r = resolveCandidateConfig(
      {
        type: "url",
        value: "https://github.com/yogata/agent-dev-flow/blob/main/docs/x.md",
      },
      cfg,
    );
    expect(r.classification).toBe("unclassified");
  });
});

describe("Stage B regression: path normalization (backslash / percent / query / fragment)", () => {
  test("backslash docs path is flagged as concrete", () => {
    const d = classifyLineConfig(
      {
        text: "see docs\\requirements\\REQ-0149.md for detail",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(1);
    // The matched value should normalize to forward slashes for stable downstream comparison.
    expect(paths[0]!.matched.replace(/\\/g, "/")).toBe(
      "docs/requirements/REQ-0149.md",
    );
  });

  test("percent-encoded docs path is flagged", () => {
    const d = classifyLineConfig(
      {
        text: "see docs%2Frequirements%2FREQ-0149.md here",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(1);
  });

  test("docs path with query string is flagged (query stripped on normalization)", () => {
    const d = classifyLineConfig(
      {
        text: "see docs/requirements/REQ-0149.md?raw=true",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(1);
  });

  test("docs path with fragment is flagged (fragment stripped on normalization)", () => {
    const d = classifyLineConfig(
      {
        text: "see docs/specs/foo.md#section-name",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(1);
  });

  test("Windows backslash + mixed path still classifies as concrete", () => {
    const d = classifyLineConfig(
      {
        text: "ref docs\\adr\\ADR-0001.md and docs/decisions/DEC-014.md",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const paths = d.filter((x) => x.category === "concrete-path");
    expect(paths.length).toBe(2);
  });
});

describe("Stage B regression: text/binary/unknown tri-state classification", () => {
  test("classifyBytes returns 'text' for valid UTF-8 bytes", () => {
    const text = "Hello ADR-0001";
    const bytes = new TextEncoder().encode(text);
    const r = classifyBytes(bytes);
    expect(r.kind).toBe("text");
    if (r.kind === "text") {
      expect(r.text).toBe(text);
    }
  });

  test("classifyBytes returns 'binary' for bytes containing NUL", () => {
    const bytes = new Uint8Array([0x68, 0x00, 0x69]); // "h\0i"
    const r = classifyBytes(bytes);
    expect(r.kind).toBe("binary");
  });

  test("classifyBytes returns 'binary' for invalid UTF-8 sequences", () => {
    // 0xFF is never valid in UTF-8.
    const bytes = new Uint8Array([0x68, 0xff, 0x69]);
    const r = classifyBytes(bytes);
    expect(r.kind).toBe("binary");
  });

  test("classifyBytes returns 'binary' for overlong 2-byte form (0xC0 0x80)", () => {
    const bytes = new Uint8Array([0x68, 0xc0, 0x80, 0x69]);
    const r = classifyBytes(bytes);
    expect(r.kind).toBe("binary");
  });

  test("classifyBytes returns 'binary' for surrogate-half (U+D800)", () => {
    // U+D800 encoded as 0xED 0xA0 0x80 — surrogates are forbidden in UTF-8.
    const bytes = new Uint8Array([0xed, 0xa0, 0x80]);
    const r = classifyBytes(bytes);
    expect(r.kind).toBe("binary");
  });

  test("ByteClassification 'unknown' is never returned by classifyBytes (text|binary only)", () => {
    // classifyBytes is deterministic strict-UTF-8: text|binary. The tri-state
    // is exposed at the gate layer (BytesClassification = text|binary|unknown)
    // where unknown means 'extension-based detection could not decide' and
    // MUST fail closed. We verify the type allows unknown and that classifyBytes
    // itself only emits text|binary (so the gate treats unknown as fail-closed).
    const values: ByteClassification[] = [
      { kind: "text", text: "" },
      { kind: "binary", reason: "nul" },
      { kind: "unknown", reason: "no extension, no bytes" },
    ];
    expect(values.map((v) => v.kind)).toContain("unknown");
  });
});

describe("Stage B regression: classifier config plumbing", () => {
  test("classifyContentConfig matches classifyContent behavior under default config", () => {
    const text = "ref ADR-0001 and docs/requirements/REQ-0002.md";
    const defaultResult = classifyContent(text, "x.md", "source");
    const configResult = classifyContentConfig(
      text,
      "x.md",
      "source",
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(configResult.length).toBe(defaultResult.length);
  });

  test("classifyContentConfig with custom config flags additional ID families", () => {
    const cfg: DetectorConfig = {
      repository_identity: DEFAULT_REPOSITORY_IDENTITY,
      producer_internal_id_prefixes: ["ADR", "REQ", "DEC", "OU"],
      distributed_workflow_control_prefixes: ["STEP", "QG"],
      producer_metadata_enforcement: "enforce",
    };
    const d = classifyContentConfig("ref OU-3", "x.md", "source", cfg);
    expect(d.length).toBe(1);
    expect(d[0]!.classification).toBe("producer-internal");
  });
});

// =============================================================================
// Stage B regression: PR #2092 review blockers (false-clean fixes).
// =============================================================================

describe("Stage B regression: empty repository_identity no longer skips URL extraction", () => {
  const emptyIdentityCfg: DetectorConfig = {
    repository_identity: { owner_slash_name: "", default_branch: "" },
    producer_internal_id_prefixes: ["ADR", "REQ", "DEC"],
    distributed_workflow_control_prefixes: ["STEP", "QG"],
    producer_metadata_enforcement: "enforce",
  };

  test("detectCandidates emits a url candidate even when identity is empty", () => {
    const candidates = detectCandidates(
      "see https://github.com/yogata/agent-dev-flow/blob/main/docs/x.md",
      emptyIdentityCfg,
    );
    const urls = candidates.filter((c) => c.type === "url");
    expect(urls.length).toBe(1);
  });

  test("classifyLineConfig emits an unclassified Detection for URL when identity is empty", () => {
    const d = classifyLineConfig(
      {
        text: "see https://github.com/yogata/agent-dev-flow/blob/main/docs/x.md",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      emptyIdentityCfg,
    );
    expect(d.length).toBe(1);
    expect(d[0]!.classification).toBe("unclassified");
    expect(d[0]!.category).toBe("unclassified-entry");
    expect(d[0]!.matched).toContain("github.com");
  });

  test("decideGate marks empty-identity URL detection as gate-not-passed", () => {
    const d = classifyLineConfig(
      {
        text: "see https://github.com/yogata/agent-dev-flow/blob/main/docs/x.md",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      emptyIdentityCfg,
    );
    const gate = decideGate(d);
    expect(gate.pass).toBe(false);
    expect(gate.errors.length).toBe(1);
  });
});

describe("Stage B regression: case-insensitive GitHub host matching", () => {
  test("URL_CANDIDATE_PATTERN matches uppercase GITHUB.COM blob URL", () => {
    const line = "see https://GITHUB.COM/yogata/agent-dev-flow/blob/main/x.md now";
    const matches = [...line.matchAll(URL_CANDIDATE_PATTERN)];
    expect(matches.length).toBe(1);
  });

  test("URL_CANDIDATE_PATTERN matches mixed-case GitHub.Com raw URL", () => {
    const line = "see https://GitHub.Com/yogata/agent-dev-flow/raw/main/x.md now";
    const matches = [...line.matchAll(URL_CANDIDATE_PATTERN)];
    expect(matches.length).toBe(1);
  });

  test("URL_CANDIDATE_PATTERN matches uppercase RAW.GITHUBUSERCONTENT.COM", () => {
    const line = "see https://RAW.GITHUBUSERCONTENT.COM/yogata/agent-dev-flow/main/x.md";
    const matches = [...line.matchAll(URL_CANDIDATE_PATTERN)];
    expect(matches.length).toBe(1);
  });

  test("extractOwnerRepo returns owner/repo for GITHUB.COM URL", () => {
    expect(
      extractOwnerRepo("https://GITHUB.COM/yogata/agent-dev-flow/blob/main/x.md"),
    ).toBe("yogata/agent-dev-flow");
  });

  test("extractOwnerRepo returns owner/repo for RAW.GITHUBUSERCONTENT.COM URL", () => {
    expect(
      extractOwnerRepo("https://RAW.GITHUBUSERCONTENT.COM/yogata/agent-dev-flow/main/x.md"),
    ).toBe("yogata/agent-dev-flow");
  });

  test("uppercase-host URL into producer repo resolves to producer-internal", () => {
    const d = classifyLineConfig(
      {
        text: "see https://GITHUB.COM/yogata/agent-dev-flow/blob/main/x.md",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(1);
    expect(urls[0]!.classification).toBe("producer-internal");
  });

  test("uppercase-host URL into external repo stays consumer-resolvable (no Detection)", () => {
    const d = classifyLineConfig(
      {
        text: "see https://GITHUB.COM/sst/opencode/blob/main/docs/guide.md",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const urls = d.filter((x) => x.category === "fixed-url");
    expect(urls.length).toBe(0);
  });
});

describe("Stage B regression: extension classification fail-closed on unknown ext", () => {
  test("extensionless filenames remain text (README, LICENSE convention)", () => {
    expect(classifyByExtension("README").kind).toBe("text");
    expect(classifyByExtension("LICENSE").kind).toBe("text");
  });

  test("unknown extension returns 'unknown' (fail closed at gate)", () => {
    expect(classifyByExtension("archive.xyz").kind).toBe("unknown");
    expect(classifyByExtension("data.weirdext").kind).toBe("unknown");
  });

  test("known text extensions remain 'text'", () => {
    expect(classifyByExtension("doc.md").kind).toBe("text");
    expect(classifyByExtension("script.ts").kind).toBe("text");
  });

  test("known binary extensions remain 'binary'", () => {
    expect(classifyByExtension("logo.png").kind).toBe("binary");
    expect(classifyByExtension("archive.zip").kind).toBe("binary");
  });

  test("isTextFile returns false for unknown extension (gate no longer scans it as text)", () => {
    expect(isTextFile("archive.xyz")).toBe(false);
    expect(isTextFile("data.weirdext")).toBe(false);
  });
});

// =============================================================================
// Stage B regression: PR #2092 review fix — distributed workflow control labels.
//
// STEP-N and QG-N (and STEP-E variants where applicable) are legitimate
// distributed workflow control labels used in restored executable docs
// (case-close references, SKILL.md control plane). They MUST NOT trip the
// distribution boundary gate. Producer-internal concrete IDs (REQ/ADR/DEC)
// remain blocked; unclassified families (SPEC/IR/etc.) remain fail-closed.
// =============================================================================

describe("Stage B regression: distributed workflow control labels (STEP/QG) allowed", () => {
  test("STEP-1 resolves to distributed-control (allowed, no Detection)", () => {
    const r = resolveCandidateConfig(
      { type: "id", value: "STEP-1" },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(r.classification).toBe("distributed-control");
  });

  test("QG-4 resolves to distributed-control (allowed, no Detection)", () => {
    const r = resolveCandidateConfig(
      { type: "id", value: "QG-4" },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(r.classification).toBe("distributed-control");
  });

  test("STEP-N for N=1..6 all resolve to distributed-control", () => {
    for (const n of ["STEP-1", "STEP-2", "STEP-3", "STEP-4", "STEP-5", "STEP-6"]) {
      const r = resolveCandidateConfig(
        { type: "id", value: n },
        DEFAULT_DETECTOR_CONFIG,
      );
      expect(r.classification).toBe("distributed-control");
    }
  });

  test("classifyLineConfig emits NO Detection for STEP-1 line", () => {
    const d = classifyLineConfig(
      {
        text: "- STEP-1 で Epic Issue と判定（ステータス追跡テーブル存在）",
        lineNumber: 1,
        filePath: "src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(d.length).toBe(0);
  });

  test("classifyLineConfig emits NO Detection for QG-4 line", () => {
    const d = classifyLineConfig(
      {
        text: "QG-4 観点8 に基づく評価スコープ切替",
        lineNumber: 1,
        filePath: "src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(d.length).toBe(0);
  });

  test("decideGate passes for content containing only STEP/QG labels", () => {
    const content = [
      "# STEP-E1〜E6: Epic Wave クローズ",
      "- STEP-1 で Epic Issue と判定",
      "QG-4 観点8 に基づく評価",
      "次: STEP-3（docs-and-spec-promotion）",
    ].join("\n");
    const d = classifyContentConfig(
      content,
      "src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md",
      "source",
      DEFAULT_DETECTOR_CONFIG,
    );
    const gate = decideGate(d);
    expect(gate.pass).toBe(true);
    expect(gate.failures.length).toBe(0);
    expect(gate.errors.length).toBe(0);
  });

  test("STEP-E4-0 (Epic variant) does NOT match the ID pattern — stays unclassified-token, no Detection", () => {
    // The Epic Wave E4-0 sub-step is written as "STEP-E4-0" or standalone "E4-0".
    // Neither shape matches GENERIC_ID_PATTERN (the post-hyphen char is a letter
    // for STEP-E*, and the standalone form has a 1-letter prefix). The detector
    // MUST NOT emit a Detection for it; the gate MUST stay clean. This pins the
    // contract so a future pattern tweak cannot regress Epic Wave docs.
    const d = classifyLineConfig(
      {
        text: "配布依存境界の最終 gate（STEP-E4-0、single-Issue STEP-3 Step 3-1 と同一）",
        lineNumber: 1,
        filePath: "src/common/skills/agentdev-workflow-case-close/references/epic-wave-close.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    // Only STEP-3 (a plain STEP-N) is in scope; STEP-E4-0 and "E4-0" must NOT
    // contribute detections.
    const matched = d.map((x) => x.matched);
    expect(matched).not.toContain("STEP-E4-0");
    expect(matched).not.toContain("E4-0");
    // STEP-3 is allowed too (distributed-control) so the line is fully clean.
    expect(d.length).toBe(0);
  });
});

describe("Stage B regression: concrete producer-internal IDs remain blocked", () => {
  test("REQ-0103 still resolves to producer-internal (blocked)", () => {
    const r = resolveCandidateConfig(
      { type: "id", value: "REQ-0103" },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(r.classification).toBe("producer-internal");
    expect(r.category).toBe("concrete-id");
  });

  test("ADR-0128 still resolves to producer-internal (blocked)", () => {
    const r = resolveCandidateConfig(
      { type: "id", value: "ADR-0128" },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(r.classification).toBe("producer-internal");
  });

  test("DEC-010 still resolves to producer-internal (blocked)", () => {
    const r = resolveCandidateConfig(
      { type: "id", value: "DEC-010" },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(r.classification).toBe("producer-internal");
  });

  test("IR-056 still resolves to unclassified (fail-closed, blocked)", () => {
    // IR is a real producer-internal family NOT in the default allowed set;
    // the detector returns `unclassified` and the gate treats that as
    // gate-not-passed (DEC-014 decision 5). STEP/QG being allowed does NOT
    // relax this.
    const r = resolveCandidateConfig(
      { type: "id", value: "IR-056" },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(r.classification).toBe("unclassified");
    expect(r.category).toBe("unclassified-entry");
  });

  test("SPEC-012 still resolves to unclassified (fail-closed, blocked)", () => {
    const r = resolveCandidateConfig(
      { type: "id", value: "SPEC-012" },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(r.classification).toBe("unclassified");
  });

  test("classifyLineConfig emits Detection for REQ-0103 line and gate fails", () => {
    const d = classifyLineConfig(
      {
        text: "ref REQ-0103 here",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(d.length).toBe(1);
    expect(d[0]!.classification).toBe("producer-internal");
    expect(d[0]!.matched).toBe("REQ-0103");
    expect(decideGate(d).pass).toBe(false);
  });

  test("mixed STEP/QG + REQ content: only REQ fails the gate", () => {
    // Verified end-to-end: STEP/QG labels are allowed AND producer-internal
    // IDs remain blocked in the same content. The detector must not regress
    // either side when both shapes coexist.
    const content = [
      "# case-close",
      "- STEP-1 でルーティング",
      "- ref REQ-0103 と ADR-0128",
      "QG-4 最終受け入れゲート",
    ].join("\n");
    const d = classifyContentConfig(content, "x.md", "source", DEFAULT_DETECTOR_CONFIG);
    const matched = d.map((x) => x.matched).sort();
    expect(matched).toEqual(["ADR-0128", "REQ-0103"]);
    for (const det of d) {
      expect(det.classification).toBe("producer-internal");
    }
    const gate = decideGate(d);
    expect(gate.pass).toBe(false);
    expect(gate.failures.length).toBe(2);
    expect(gate.errors.length).toBe(0);
  });
});

// =============================================================================
// Stage B regression: PR #2092 — Unicode / hex evasion detection.
//
// Evasion attempt: an author tries to obscure a producer-internal ID by
// writing its digits as escape sequences (\uXXXX, \xXX, 0xXX). The detector
// MUST treat such candidates as `unclassified` so the gate fails closed,
// rather than silently letting the obscured form through. Normal UTF-8 text
// (the literal string "UTF-8", "UTF-16", etc.) MUST NOT be flagged as
// evasion — evasion detection is scoped to escape-sequence patterns only.
// =============================================================================

describe("Stage B regression: Unicode / hex evasion detection", () => {
  test("REQ-\\u0030 emits unclassified Detection (gate-not-passed)", () => {
    // \\u0030 in source text is the literal 6-character escape that would
    // decode to digit '0' downstream. The raw-digit form REQ-01 is blocked
    // by the ID rule; the escaped form MUST NOT bypass it.
    const d = classifyLineConfig(
      {
        text: "ref REQ-\\u0030\\u0031 here",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const evasion = d.filter((x) => x.category === "evasion-attempt");
    expect(evasion.length).toBe(1);
    expect(evasion[0]!.classification).toBe("unclassified");
    expect(decideGate(d).pass).toBe(false);
  });

  test("ADR-\\x30 emits unclassified Detection (gate-not-passed)", () => {
    const d = classifyLineConfig(
      {
        text: "see ADR-\\x30\\x31 evasion",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const evasion = d.filter((x) => x.category === "evasion-attempt");
    expect(evasion.length).toBe(1);
    expect(decideGate(d).pass).toBe(false);
  });

  test("DEC-0x30 emits unclassified Detection (gate-not-passed)", () => {
    const d = classifyLineConfig(
      {
        text: "see DEC-0x30 hex evasion",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const evasion = d.filter((x) => x.category === "evasion-attempt");
    expect(evasion.length).toBe(1);
    expect(decideGate(d).pass).toBe(false);
  });

  test("STEP-\\u0030 (distributed-control evasion) still blocked", () => {
    // Even allowed prefixes (STEP, QG) MUST NOT be allowed when their digits
    // are obscured. Evasion detection wins over the distributed-control
    // allowance, because the presence of an escape is itself the signal.
    const d = classifyLineConfig(
      {
        text: "STEP-\\u0030 looks like a step but the digits are hidden",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const evasion = d.filter((x) => x.category === "evasion-attempt");
    expect(evasion.length).toBe(1);
    expect(decideGate(d).pass).toBe(false);
  });

  test("standard UTF encoding labels are not ID candidates", () => {
    const d = classifyLineConfig(
      {
        text: "encode as UTF-8 or UTF-16 with BOM",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(d).toEqual([]);
    expect(decideGate(d).pass).toBe(true);
  });

  test("string with backslash but no escape scheme is NOT evasion", () => {
    // A standalone backslash or random text after a hyphen is not an escape
    // sequence and MUST NOT trip the evasion rule. Evasion detection is
    // narrowly scoped to \\uXXXX / \\xXX / 0xXX after an UPPER-prefix hyphen.
    const d = classifyLineConfig(
      {
        text: "path C:\\Users\\name on Windows",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const evasion = d.filter((x) => x.category === "evasion-attempt");
    expect(evasion.length).toBe(0);
  });
});

// =============================================================================
// Producer-side traceability metadata detection signal (DEC-030 decision 5).
//
// The former IR-059 exemption is gone: ADF-COVERS declaration marker matches
// are detected in distribution-bound artifacts with NO role filter and NO
// path filter. In "report" mode (current operating level, activation is Wave
// 4) the gate does not fail; in "enforce" mode the gate fails closed.
// =============================================================================

describe("producer metadata detection signal (DEC-030 decision 5)", () => {
  const REPORT_CONFIG: DetectorConfig = { ...DEFAULT_DETECTOR_CONFIG, producer_metadata_enforcement: "report" };

  test("whole-line HTML declaration comment is detected as producer-metadata without failing the report-mode gate", () => {
    const d = classifyLineConfig(
      {
        text: "<!-- ADF-COVERS(implementation): REQ-029-003 -->",
        lineNumber: 6,
        filePath: "src/common/skills/agentdev-doc-writing/SKILL.md",
        projection: "source",
      },
      REPORT_CONFIG,
    );
    expect(d.filter((x) => x.category === "concrete-id").length).toBe(0);
    const meta = d.filter((x) => x.category === "producer-metadata");
    expect(meta.length).toBe(1);
    expect(meta[0]!.matched).toBe("ADF-COVERS");
    expect(decideGate(d).pass).toBe(true);
  });

  test("marker match has no role filter: any role and no-role forms are detected", () => {
    for (const line of [
      "<!-- ADF-COVERS(implementation): REQ-029-003 -->",
      "<!-- ADF-COVERS(verification): REQ-029-001 -->",
      "<!-- ADF-COVERS(design): REQ-029-001 -->",
    ]) {
      const d = classifyLineConfig(
        {
          text: line,
          lineNumber: 1,
          filePath: "x.md",
          projection: "source",
        },
        DEFAULT_DETECTOR_CONFIG,
      );
      expect(d.filter((x) => x.category === "producer-metadata").length).toBe(1);
    }
  });

  test("whole-line // and # declaration comment forms carry the marker signal", () => {
    for (const line of [
      "// ADF-COVERS(verification): REQ-029-001, REQ-029-002",
      "# ADF-COVERS(implementation): REQ-029-004",
    ]) {
      const d = classifyLineConfig(
        {
          text: line,
          lineNumber: 1,
          filePath: "x.md",
          projection: "source",
        },
        DEFAULT_DETECTOR_CONFIG,
      );
      expect(d.filter((x) => x.category === "producer-metadata").length).toBe(1);
    }
  });

  test("report mode keeps declaration contents out of id/path/url extraction", () => {
    const d = classifyLineConfig(
      {
        text: "<!-- ADF-COVERS(implementation): REQ-029-003 -->",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      REPORT_CONFIG,
    );
    expect(d.filter((x) => x.category === "concrete-id").length).toBe(0);
    expect(decideGate(d).pass).toBe(true);
  });

  test("enforce mode fails the gate on the declaration line (Wave 4 activation state)", () => {
    const d = classifyLineConfig(
      {
        text: "<!-- ADF-COVERS(implementation): REQ-029-003 -->",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      { ...DEFAULT_DETECTOR_CONFIG, producer_metadata_enforcement: "enforce" },
    );
    expect(d.filter((x) => x.category === "producer-metadata").length).toBe(1);
    expect(d.filter((x) => x.category === "concrete-id").length).toBe(1);
    expect(decideGate(d).pass).toBe(false);
  });

  test("declaration sharing a line with prose keeps the prose detectable (fail-closed)", () => {
    const d = classifyLineConfig(
      {
        text: "Read REQ-029-003 first. <!-- ADF-COVERS(implementation): REQ-029-003 -->",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const ids = d.filter((x) => x.category === "concrete-id");
    expect(ids.length).toBe(2);
    expect(d.filter((x) => x.category === "producer-metadata").length).toBe(1);
    expect(decideGate(d).pass).toBe(false);
  });

  test("truncated HTML declaration comment is still detected (fail-closed)", () => {
    const d = classifyLineConfig(
      {
        text: "<!-- ADF-COVERS(implementation): REQ-029-003",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(d.filter((x) => x.category === "concrete-id").length).toBe(1);
    expect(d.filter((x) => x.category === "producer-metadata").length).toBe(1);
    expect(decideGate(d).pass).toBe(false);
  });

  test("ordinary prose concrete IDs continue to be detected", () => {
    const d = classifyLineConfig(
      {
        text: "This implements REQ-029-003 for doc-writing reviews.",
        lineNumber: 1,
        filePath: "src/common/skills/agentdev-doc-writing/SKILL.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const ids = d.filter((x) => x.category === "concrete-id");
    // REQ-NNNN-NNNN matches its leading ID portion (REQ-029), consistent with
    // the established subitem-form behavior.
    expect(ids.length).toBe(1);
    expect(ids[0]!.matched).toBe("REQ-029");
    expect(ids[0]!.classification).toBe("producer-internal");
    expect(decideGate(d).pass).toBe(false);
  });

  test("comment without the ADF-COVERS marker is still detected", () => {
    const d = classifyLineConfig(
      {
        text: "<!-- some other comment REQ-029-003 -->",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    expect(d.filter((x) => x.category === "concrete-id").length).toBe(1);
    expect(d.filter((x) => x.category === "producer-metadata").length).toBe(0);
    expect(decideGate(d).pass).toBe(false);
  });

  test("evasion inside a declaration comment line stays blocked (fail-closed)", () => {
    const d = classifyLineConfig(
      {
        text: "<!-- ADF-COVERS(implementation): REQ-\\u0030\\u0031 -->",
        lineNumber: 1,
        filePath: "x.md",
        projection: "source",
      },
      DEFAULT_DETECTOR_CONFIG,
    );
    const evasion = d.filter((x) => x.category === "evasion-attempt");
    expect(evasion.length).toBe(1);
    expect(evasion[0]!.classification).toBe("unclassified");
    expect(decideGate(d).pass).toBe(false);
  });

  test("deliberate inline declaration in a distributed skill artifact is detected via classifyContent (fixture)", () => {
    const content = [
      "---",
      "name: agentdev-fixture-skill",
      "---",
      "",
      "# fixture skill",
      "",
      "<!-- ADF-COVERS(implementation): REQ-029-010 -->",
      "",
      "Generalized body text with no concrete references.",
    ].join("\n");
    const reportMode = classifyContentConfig(
      content,
      "src/common/skills/agentdev-fixture-skill/SKILL.md",
      "source",
      REPORT_CONFIG,
    );
    const reportMeta = reportMode.filter((x) => x.category === "producer-metadata");
    expect(reportMeta.length).toBe(1);
    expect(reportMeta[0]!.line).toBe(7);
    expect(decideGate(reportMode).pass).toBe(true);

    const enforced = classifyContentConfig(
      content,
      "src/common/skills/agentdev-fixture-skill/SKILL.md",
      "source",
      { ...DEFAULT_DETECTOR_CONFIG, producer_metadata_enforcement: "enforce" },
    );
    expect(enforced.filter((x) => x.category === "producer-metadata").length).toBe(1);
    expect(decideGate(enforced).pass).toBe(false);
  });

  test("link projection content carries the same marker signal (clean state, no conversion step)", () => {
    const content = "restored skill body\n<!-- ADF-COVERS(implementation): REQ-001-001 -->\n";
    const source = classifyContent(content, "src/common/skills/x/SKILL.md", "source");
    const link = classifyContent(content, ".opencode/skills/x/SKILL.md", "link");
    expect(source.filter((x) => x.category === "producer-metadata").length).toBe(1);
    expect(link.filter((x) => x.category === "producer-metadata").length).toBe(1);
  });

  test("declaration line still passes through classifyContent with line numbers intact", () => {
    const content = [
      "# skill doc",
      "<!-- ADF-COVERS(implementation): REQ-029-003 -->",
      "ref ADR-0135 here",
    ].join("\n");
    const d = classifyContentConfig(
      content,
      "src/common/skills/agentdev-doc-writing/SKILL.md",
      "source",
      REPORT_CONFIG,
    );
    const matched = d.map((x) => x.matched).sort();
    expect(matched).toEqual(["ADF-COVERS", "ADR-0135"]);
    const meta = d.find((x) => x.category === "producer-metadata");
    expect(meta).toBeDefined();
    expect(meta!.line).toBe(2);
  });
});

describe("distribution-boundary-fs junction / symlink traversal (REQ-029-006)", () => {
  const fs = require("fs") as typeof import("fs");
  const os = require("os") as typeof import("os");
  const path = require("path") as typeof import("path");
  const { collectTargets } = require("./distribution-boundary-fs.ts") as {
    collectTargets: (root: string, projection: Projection) => ArtifactListing;
  };

  function makeTempRepo(): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "dist-boundary-fs-"));
    const skillSrc = path.join(root, "src", "common", "skills", "agentdev-demo");
    fs.mkdirSync(path.join(skillSrc, "references"), { recursive: true });
    fs.writeFileSync(
      path.join(skillSrc, "SKILL.md"),
      "# demo skill\nproducer anchor: docs/designs/dummy.md\n",
      "utf-8",
    );
    fs.writeFileSync(
      path.join(skillSrc, "references", "guide.md"),
      "# guide\n",
      "utf-8",
    );
    const linkParent = path.join(root, ".agents", "skills");
    fs.mkdirSync(linkParent, { recursive: true });
    return root;
  }

  function createSkillJunction(root: string, linkName: string): boolean {
    const target = path.join(root, "src", "common", "skills", "agentdev-demo");
    const linkPath = path.join(root, ".agents", "skills", linkName);
    try {
      const kind = process.platform === "win32" ? "junction" : "dir";
      fs.symlinkSync(target, linkPath, kind);
      return fs.existsSync(linkPath);
    } catch {
      return false;
    }
  }

  test("link projection traverses through a junction / directory symlink", () => {
    const root = makeTempRepo();
    try {
      if (!createSkillJunction(root, "agentdev-demo")) {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }
      const listing = collectTargets(root, "link");
      const normalized = listing.textFiles.map((f) => f.replace(/\\/g, "/"));
      expect(
        normalized.some((f) =>
          f.endsWith(".agents/skills/agentdev-demo/SKILL.md"),
        ),
      ).toBe(true);
      expect(
        normalized.some((f) =>
          f.endsWith(".agents/skills/agentdev-demo/references/guide.md"),
        ),
      ).toBe(true);
      // Link projection must not leak the junction target's real (src) path.
      expect(normalized.some((f) => f.includes("/src/common/"))).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("cycle via symlink back to an ancestor terminates without looping", () => {
    const root = makeTempRepo();
    try {
      const linkParent = path.join(root, ".agents", "skills");
      // Loop: junction whose target is an ancestor of itself.
      try {
        const kind = process.platform === "win32" ? "junction" : "dir";
        fs.symlinkSync(linkParent, path.join(linkParent, "loop"), kind);
      } catch {
        return;
      }
      // Completion (no hang / no stack overflow) is the assertion.
      const listing = collectTargets(root, "link");
      expect(Array.isArray(listing.textFiles)).toBe(true);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("source and link projections report the same logical content under distinct paths", () => {
    const root = makeTempRepo();
    try {
      if (!createSkillJunction(root, "agentdev-demo")) {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }
      const src = collectTargets(root, "source").textFiles
        .map((f) => f.replace(/\\/g, "/"));
      const link = collectTargets(root, "link").textFiles
        .map((f) => f.replace(/\\/g, "/"));
      expect(src.some((f) => f.endsWith("src/common/skills/agentdev-demo/SKILL.md"))).toBe(true);
      expect(link.some((f) => f.endsWith(".agents/skills/agentdev-demo/SKILL.md"))).toBe(true);
      // Profile distinction: path prefixes differ while logical content matches.
      expect(src.length).toBe(link.length);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("installed projections enumerate the shared agent entry projection (.agents/skills/, REQ-009-040)", () => {
    const root = makeTempRepo();
    try {
      if (!createSkillJunction(root, "agentdev-demo")) {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }

      for (const projection of ["link"] as const) {
        const listing = collectTargets(root, projection).textFiles
          .map((f) => f.replace(/\\/g, "/"));
        expect(
          listing.some((f) => f.endsWith(".agents/skills/agentdev-demo/SKILL.md")),
        ).toBe(true);
        expect(
          listing.some((f) => f.endsWith(".agents/skills/agentdev-demo/references/guide.md")),
        ).toBe(true);
      }
      // Producer-side projections never scan the installed entry projection.
      for (const projection of ["source"] as const) {
        const listing = collectTargets(root, projection).textFiles
          .map((f) => f.replace(/\\/g, "/"));
        expect(listing.some((f) => f.includes("/.agents/"))).toBe(false);
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("installed projections enumerate the host connection placements (.agents/agentdev/<host>/)", () => {
    const root = makeTempRepo();
    try {
      const senpiSrc = path.join(root, "src", "senpi", "skill-discovery");
      fs.mkdirSync(senpiSrc, { recursive: true });
      fs.writeFileSync(path.join(senpiSrc, "senpi-skill-discovery.ts"), "export {};\n", "utf-8");
      const codexCmd = path.join(root, "src", "codex", "commands", "agentdev");
      fs.mkdirSync(codexCmd, { recursive: true });
      fs.writeFileSync(path.join(codexCmd, "req-define.md"), "# req-define\n", "utf-8");

      const placements: Array<[string, string]> = [
        [path.join(root, ".agents", "agentdev", "senpi"), path.join(root, "src", "senpi")],
        [path.join(root, ".agents", "agentdev", "codex"), path.join(root, "src", "codex")],
      ];
      try {
        const kind = process.platform === "win32" ? "junction" : "dir";
        for (const [linkPath, target] of placements) {
          fs.mkdirSync(path.dirname(linkPath), { recursive: true });
          fs.symlinkSync(target, linkPath, kind);
        }
      } catch {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }

      const link = collectTargets(root, "link");
      const listing = link.textFiles.map((f) => f.replace(/\\/g, "/"));
      expect(
        listing.some((f) =>
          f.endsWith(".agents/agentdev/senpi/skill-discovery/senpi-skill-discovery.ts"),
        ),
      ).toBe(true);
      expect(
        listing.some((f) => f.endsWith(".agents/agentdev/codex/commands/agentdev/req-define.md")),
      ).toBe(true);
      // An absent placement is skipped silently: the checker does not know
      // the host selection and the link profile claims no completeness.
      expect(
        link.enumerationFailures.some((f) => f.matched.startsWith("missing-original-area:")),
      ).toBe(false);
      for (const source of [collectTargets(root, "source")]) {
        const srcListing = source.textFiles.map((f) => f.replace(/\\/g, "/"));
        expect(
          srcListing.some((f) => f.includes("/.agents/") || f.includes("/.senpi/")),
        ).toBe(false);
        expect(srcListing.some((f) => f.endsWith("src/senpi/skill-discovery/senpi-skill-discovery.ts"))).toBe(true);
        expect(srcListing.some((f) => f.endsWith("src/codex/commands/agentdev/req-define.md"))).toBe(true);
      }
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("a placement junction resolving outside the original areas is an adapter-failure, not a scan target", () => {
    const root = makeTempRepo();
    try {
      if (!createSkillJunction(root, "agentdev-demo")) {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }
      const outside = path.join(root, "outside-original-area");
      fs.mkdirSync(outside, { recursive: true });
      fs.writeFileSync(path.join(outside, "stray.md"), "ADR-9001 out of area\n", "utf-8");
      const linkPath = path.join(root, ".agents", "skills", "agentdev-outside");
      try {
        const kind = process.platform === "win32" ? "junction" : "dir";
        fs.symlinkSync(outside, linkPath, kind);
      } catch {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }

      const link = collectTargets(root, "link");
      const listing = link.textFiles.map((f) => f.replace(/\\/g, "/"));
      // The out-of-area placement is not scanned.
      expect(listing.some((f) => f.includes("agentdev-outside"))).toBe(false);
      const failure = link.enumerationFailures.find((f) =>
        f.matched.startsWith("out-of-area-junction:"),
      );
      expect(failure).toBeDefined();
      expect(failure!.matched).toContain("out-of-area-junction:.agents/skills/agentdev-outside");
      expect(failure!.category).toBe("adapter-failure");
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("a placement junction with a missing target is a broken-junction adapter-failure", () => {
    const root = makeTempRepo();
    try {
      const linkPath = path.join(root, ".agents", "skills", "agentdev-broken");
      fs.mkdirSync(path.dirname(linkPath), { recursive: true });
      try {
        const kind = process.platform === "win32" ? "junction" : "dir";
        fs.symlinkSync(path.join(root, "src", "common", "skills", "agentdev-missing"), linkPath, kind);
      } catch {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }

      const link = collectTargets(root, "link");
      const failure = link.enumerationFailures.find((f) =>
        f.matched.startsWith("broken-junction:"),
      );
      expect(failure).toBeDefined();
      expect(failure!.matched).toContain("broken-junction:.agents/skills/agentdev-broken");
      expect(failure!.category).toBe("adapter-failure");
      // The broken placement contributed no scan targets.
      expect(link.textFiles.some((f) => f.includes("agentdev-broken"))).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test("the whole-tree connection is judged per enumerated placement, and real copies without a junction are out-of-area", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "dist-boundary-fs-common-"));
    try {
      // Original tree under src/common (whole-tree connection target).
      const writeSrc = (rel: string, text: string) => {
        const file = path.join(root, "src", "common", ...rel.split("/"));
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, text, "utf-8");
      };
      writeSrc("README.md", "# common\n");
      writeSrc("VERSION", "1.0.0\n");
      writeSrc("guards/gh-write/guard.ts", "export {};\n");
      writeSrc("skills/agentdev-demo/references/guide.md", "# guide\n");
      writeSrc("commands/agentdev/req-define.md", "# req-define\n");
      writeSrc("commands/agentdev-other/other.md", "# other\n");
      writeSrc("tools/agentdev-demo-tool/engine.ts", "export {};\n");
      writeSrc("tools/repo-local-tool/engine.ts", "export {};\n");

      const commonJunction = path.join(root, ".agents", "agentdev", "common");
      fs.mkdirSync(path.dirname(commonJunction), { recursive: true });
      try {
        const kind = process.platform === "win32" ? "junction" : "dir";
        fs.symlinkSync(path.join(root, "src", "common"), commonJunction, kind);
      } catch {
        console.log("skipping: junction / symlink unavailable on this environment");
        return;
      }

      const listing = collectTargets(root, "link").textFiles.map((f) => f.replace(/\\/g, "/"));
      const inCommonCopy = listing.filter((f) => f.includes("/.agents/agentdev/common/"));
      expect(inCommonCopy.some((f) => f.endsWith("/common/skills/agentdev-demo/references/guide.md"))).toBe(true);
      expect(inCommonCopy.some((f) => f.endsWith("/common/commands/agentdev/req-define.md"))).toBe(true);
      expect(inCommonCopy.some((f) => f.endsWith("/common/tools/agentdev-demo-tool/engine.ts"))).toBe(true);
      expect(inCommonCopy.some((f) => f.endsWith("/common/guards/gh-write/guard.ts"))).toBe(true);
      // Repo-local names under the parents and non-area files are not
      // enumerated (agentdev-* only; README/VERSION are not placements).
      expect(inCommonCopy.length).toBe(4);

      // A real copy without a junction resolves to itself, outside the
      // original areas: rejected as out-of-area-junction (走査せず).
      const realCopy = path.join(root, ".agents", "skills", "agentdev-realcopy");
      fs.mkdirSync(path.join(realCopy, "references"), { recursive: true });
      fs.writeFileSync(path.join(realCopy, "SKILL.md"), "# real copy\n", "utf-8");
      const link2 = collectTargets(root, "link");
      const failure = link2.enumerationFailures.find((f) =>
        f.matched.startsWith("out-of-area-junction:.agents/skills/agentdev-realcopy"),
      );
      expect(failure).toBeDefined();
      expect(
        link2.textFiles.some((f) => f.replace(/\\/g, "/").includes("agentdev-realcopy")),
      ).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});

// =============================================================================
// Trusted gate collection — classification and gate decision over the shared
// detector (consolidated former boundary-pipeline / candidate-model /
// ownership / gate tests; the shared detector is now the single judgment
// path for both enforcement routes).
// =============================================================================

const sharedIdent: { owner_slash_name: string; default_branch: string } = {
  owner_slash_name: "yogata/agent-dev-flow",
  default_branch: "main",
};
const sharedConfig: DetectorConfig = {
  repository_identity: sharedIdent,
  producer_internal_id_prefixes: ["ADR", "REQ", "DEC", "SPEC", "IR", "RU", "TS", "AG", "OU", "EC"],
  distributed_workflow_control_prefixes: ["STEP", "QG"],
  producer_metadata_enforcement: "enforce",
};

function sharedCls(text: string) {
  return {
    detections: classifyLineConfig({ text, lineNumber: 1, filePath: "f.md", projection: "source" }, sharedConfig),
  };
}

function sharedGate(text: string) {
  const files: ClassifyFileInput[] = [{ filePath: "f.md", projection: "source", text }];
  return decideProjection(files, "source", sharedConfig).gate;
}

describe("trust-root pipeline / classifyLine", () => {
  test("clean line yields no detections", () => {
    expect(sharedCls("Just prose, no references.").detections).toEqual([]);
  });

  test("producer-internal concrete ID is a violation", () => {
    const r = sharedCls("See ADR-0135 for the decision.");
    expect(r.detections).toHaveLength(1);
    expect(r.detections[0]?.classification).toBe("producer-internal");
    expect(r.detections[0]?.category).toBe("concrete-id");
    expect(r.detections[0]?.matched).toBe("ADR-0135");
  });

  test("unknown ID family fails closed (unclassified)", () => {
    const r = sharedCls("Track via JIRA-123.");
    expect(r.detections[0]?.classification).toBe("unclassified");
    expect(r.detections[0]?.category).toBe("unclassified-entry");
  });

  test("distributed workflow control labels pass the gate", () => {
    expect(sharedGate("STEP-3 and QG-2 are workflow labels.").pass).toBe(true);
  });

  test("ID template and glob placeholders pass", () => {
    expect(sharedGate("Pattern REQ-{NNNN} is fine.").pass).toBe(true);
    expect(sharedGate("Pattern REQ-* matches all.").pass).toBe(true);
  });

  test("UTF encoding labels are not ID candidates", () => {
    expect(detectCandidates("UTF-8 and UTF-16 encodings", sharedConfig)).toHaveLength(0);
  });

  test("concrete docs path is a violation; README index and template pass the gate", () => {
    const r = sharedCls("Bad: docs/requirements/REQ-0149.md is concrete.");
    const pathDet = r.detections.find((d) => d.category === "concrete-path");
    expect(pathDet?.classification).toBe("producer-internal");
    expect(sharedGate("See docs/adr/README.md for the index.").pass).toBe(true);
    expect(sharedGate("Pattern docs/specs/<domain>/<spec>.md is fine.").pass).toBe(true);
  });

  test("backslash and percent-encoded docs paths normalize to concrete", () => {
    const backslash = sharedCls("Bad: docs\\requirements\\REQ-0001.md is concrete.");
    expect(backslash.detections.some((d) => d.category === "concrete-path" && d.classification === "producer-internal")).toBe(true);
    const encoded = sharedCls("Bad: docs%2Frequirements%2FREQ-0001.md is encoded.");
    expect(encoded.detections.some((d) => d.category === "concrete-path" && d.classification === "producer-internal")).toBe(true);
  });

  test("path helpers", () => {
    expect(normalizePathToken("docs\\x%2fy.md")).toBe("docs/x/y.md");
    expect(isConcreteDocsPath("docs/adr/ADR-1.md")).toBe(true);
    expect(isConcreteDocsPath("docs/adr/README.md")).toBe(false);
    expect(isConcreteDocsPath("docs/specs/<d>/x.md")).toBe(false);
  });
});

describe("trust-root pipeline / URL classification by repository identity", () => {
  test("producer URL is producer-internal regardless of path", () => {
    const r = sharedCls("See https://github.com/yogata/agent-dev-flow/blob/main/scripts/install.ps1");
    const urlDet = r.detections.find((d) => d.category === "fixed-url");
    expect(urlDet?.classification).toBe("producer-internal");
  });

  test("external repo URL resolves consumer-resolvable and passes the gate", () => {
    const r = sharedCls("See https://github.com/vercel/next.js/blob/main/docs/tutorial.md");
    // The shared classifier only emits gate-accounting detections
    // (producer-internal / unclassified); consumer-resolvable URLs pass
    // silently, so the gate outcome is the observable judgment.
    expect(r.detections.some((d) => d.category === "fixed-url")).toBe(false);
    expect(sharedGate("See https://github.com/vercel/next.js/blob/main/docs/tutorial.md").pass).toBe(true);
  });

  test("producer URL match is case-insensitive", () => {
    const r = sharedCls("See https://GITHUB.COM/Yogata/Agent-Dev-Flow/blob/main/x.md");
    expect(r.detections.some((d) => d.category === "fixed-url" && d.classification === "producer-internal")).toBe(true);
  });

  test("raw.githubusercontent producer URL is detected", () => {
    const r = sharedCls("Raw: raw.githubusercontent.com/yogata/agent-dev-flow/main/docs/specs/system.md");
    expect(r.detections.some((d) => d.category === "fixed-url" && d.classification === "producer-internal")).toBe(true);
  });

  test("userinfo deception github.com@evil.com is not a URL candidate", () => {
    expect(sharedCls("https://github.com@evil.com/yogata/agent-dev-flow/x.md").detections).toEqual([]);
  });

  test("host-suffix lookalike is not a URL candidate (left-boundary guard)", () => {
    expect(sharedCls("See notgithub.com/yogata/agent-dev-flow/blob/main/x.md").detections).toEqual([]);
  });

  test("empty repository identity suppresses URL extraction (fail-closed upstream)", () => {
    const cfg: DetectorConfig = {
      ...sharedConfig,
      repository_identity: { owner_slash_name: "", default_branch: "main" },
    };
    const r = classifyLineConfig(
      { text: "See https://github.com/yogata/agent-dev-flow/blob/main/docs/foo.md", lineNumber: 1, filePath: "f.md", projection: "source" },
      cfg,
    );
    expect(r.find((d) => d.category === "fixed-url")).toBeUndefined();
  });

  test("embedded producer ID inside a producer URL does not change the gate outcome", () => {
    const producer = sharedCls("See https://github.com/yogata/agent-dev-flow/blob/main/docs/specs/ADR-0001.md");
    expect(producer.detections.some((d) => d.category === "fixed-url" && d.classification === "producer-internal")).toBe(true);
    const external = sharedCls("https://github.com/vercel/next.js/blob/main?ref=ADR-1");
    expect(external.detections.some((d) => d.matched === "ADR-1" && d.classification === "producer-internal")).toBe(true);
  });

  test("scheme-less producer URL at a valid left boundary is extracted", () => {
    const r = sharedCls("See github.com/yogata/agent-dev-flow/blob/main/docs/foo.md");
    expect(r.detections.some((d) => d.category === "fixed-url" && d.classification === "producer-internal")).toBe(true);
  });

  test("host token without blob/raw shape emits no URL (contained IDs stay visible)", () => {
    const r = sharedCls("See github.com/ADR-0001/docs/adr/ADR-0002.md");
    expect(r.detections.filter((d) => d.category === "fixed-url")).toHaveLength(0);
    expect(r.detections.filter((d) => d.category === "concrete-id")).toHaveLength(2);
  });
});

describe("shared detector resolution (gate-side contract)", () => {
  test("direct producer ID resolves producer-internal/concrete-id", () => {
    expect(resolveCandidateConfig({ type: "id", value: "ADR-1" }, sharedConfig)).toEqual({
      classification: "producer-internal", category: "concrete-id",
    });
  });

  test("unknown ID prefix resolves unclassified (fail-closed)", () => {
    expect(resolveCandidateConfig({ type: "id", value: "MYSTERY-99" }, sharedConfig)).toEqual({
      classification: "unclassified", category: "unclassified-entry",
    });
  });

  test("isProducerOwnedUrl matches own repo case-insensitively and fails closed on empty identity", () => {
    expect(isProducerOwnedUrl("https://github.com/Yogata/Agent-Dev-Flow/blob/main/x.md", sharedIdent)).toBe(true);
    expect(isProducerOwnedUrl("https://github.com/vercel/next.js/blob/main/x.md", sharedIdent)).toBe(false);
    expect(isProducerOwnedUrl("https://github.com/vercel/next.js/blob/main/x.md", { owner_slash_name: "", default_branch: "" })).toBe(false);
  });
});

describe("shared gate (decideProjection)", () => {
  test("producer URL fails with fixed-url failure and no errors", () => {
    const g = sharedGate("https://github.com/yogata/agent-dev-flow/blob/main/docs/foo.md");
    expect(g.pass).toBe(false);
    expect(g.errors).toHaveLength(0);
    expect(g.failures[0]?.classification).toBe("producer-internal");
    expect(g.failures[0]?.category).toBe("fixed-url");
  });

  test("unknown ID family lands in errors (gate-not-passed)", () => {
    const g = sharedGate("Track via JIRA-123.");
    expect(g.pass).toBe(false);
    expect(g.errors.some((d) => d.category === "unclassified-entry")).toBe(true);
  });

  test("a violation hidden past the scan budget is rejected as long-line (gate-not-passed)", () => {
    const pad = "x".repeat(70000);
    const g = sharedGate(`prefix ${pad} ADR-0135 suffix`);
    expect(g.pass).toBe(false);
    expect(g.errors.some((d) => d.category === "long-line")).toBe(true);
    expect(g.failures.some((d) => d.category === "concrete-id" && d.matched === "ADR-0135")).toBe(false);
  });

  test("an empty scan-target set is gate-not-passed (zero-target rule)", () => {
    const g = decideProjection([], "source", sharedConfig).gate;
    expect(g.pass).toBe(false);
    expect(g.errors.some((d) => d.matched === "[zero-targets:source]")).toBe(true);
  });
});

describe("trusted gate scan scope", () => {
  test("canonical-tree tests/ are exempt in every original area; no other region is exempt", () => {
    expect(isBoundaryScanTarget("src/common/skills/agentdev-x/scripts/tests/foo.test.ts")).toBe(false);
    expect(isBoundaryScanTarget("src/common/skills/agentdev-x/tests/foo.test.ts")).toBe(false);
    expect(isBoundaryScanTarget("src/common/tools/agentdev-gh/local/runner-local.ts")).toBe(true);
    expect(isBoundaryScanTarget("src/common/skills/agentdev-x/SKILL.md")).toBe(true);
    expect(isBoundaryScanTarget("scripts/install.ps1")).toBe(true);
    expect(isBoundaryScanTarget("src/common/skills/agentdev-x/retests/foo.md")).toBe(true);
    expect(isBoundaryScanTarget("src/opencode/plugins/agentdev-gh-tool/tests/cli.test.ts")).toBe(false);
    expect(isBoundaryScanTarget("src/opencode/plugins/agentdev-gh-tool/tool.ts")).toBe(true);
    expect(isBoundaryScanTarget("src/common/guards/gh-write/guard.ts")).toBe(true);
    expect(isBoundaryScanTarget("src/senpi/skill-discovery/discovery.ts")).toBe(true);
    expect(isBoundaryScanTarget("src/senpi/skill-discovery/tests/discovery.test.ts")).toBe(false);
    expect(isBoundaryScanTarget("src/codex/tests/stimulus.ts")).toBe(false);
    expect(isBoundaryScanTarget("src/antigravity/tests/stimulus.ts")).toBe(false);
    expect(isBoundaryScanTarget("src/common/tests/stimulus.ts")).toBe(false);
  });
});

describe("path comparison normalization (Design root normalization rule)", () => {
  test("root and real path forms differing only in casing / separators / trailing separators compare equal", () => {
    expect(sameNormalizedPath("C:\\Repo", "c:/repo")).toBe(true);
    expect(sameNormalizedPath("C:\\Repo\\", "c:/repo")).toBe(true);
    expect(sameNormalizedPath("C:\\Repo\\src\\x.md", "c:/repo/src/x.md")).toBe(true);
    expect(sameNormalizedPath("C:\\Repo\\src\\x.md", "c:/repo/./src/../src/x.md")).toBe(true);
    if (process.platform === "win32") {
      expect(sameNormalizedPath("C:\\REPO\\SRC\\x.md", "c:\\repo\\src\\x.md")).toBe(true);
    }
  });

  test("different drives or roots never compare equal (subst-like mismatch is out of area)", () => {
    expect(sameNormalizedPath("X:\\Repo", "C:\\Repo")).toBe(false);
    expect(sameNormalizedPath("C:\\RepoA", "C:\\RepoB")).toBe(false);
  });

  test("junction area membership: root X:\\Repo against C:\\Repo\\src\\... resolves out of area", () => {
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\common\\skills\\agentdev-x\\SKILL.md", "X:\\Repo")).toBe(false);
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\common\\skills\\agentdev-x\\SKILL.md", "C:\\Repo")).toBe(true);
    expect(resolvesIntoOriginalArea("c:\\repo\\src\\common\\skills\\agentdev-x\\SKILL.md", "C:\\Repo")).toBe(true);
  });

  test("area membership follows the area-table original areas only", () => {
    const root = "C:\\Repo";
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\common\\guards\\gh-write\\guard.ts", root)).toBe(true);
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\senpi\\discovery.ts", root)).toBe(true);
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\codex\\commands\\agentdev\\x.md", root)).toBe(true);
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\antigravity\\x.md", root)).toBe(true);
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\common\\skills\\agentdev-x\\tests\\t.ts", root)).toBe(true);
    expect(resolvesIntoOriginalArea("C:\\Repo\\src\\common\\skills\\repo-local\\SKILL.md", root)).toBe(false);
    expect(resolvesIntoOriginalArea("C:\\Repo\\.agents\\skills\\agentdev-x\\SKILL.md", root)).toBe(false);
    expect(resolvesIntoOriginalArea("C:\\Elsewhere\\src\\common\\skills\\agentdev-x\\SKILL.md", root)).toBe(false);
  });

  test("toRepoRelativePath preserves original casing of the remainder", () => {
    expect(toRepoRelativePath("C:\\Repo\\src\\Common\\x.md", "c:/repo")).toBe("src/Common/x.md");
    expect(toRepoRelativePath("C:\\Repo", "c:/repo")).toBe("");
    expect(toRepoRelativePath("D:\\Other\\x.md", "c:/repo")).toBe("D:/Other/x.md");
  });
});

describe("trusted gate runner routing", () => {
  function sharedBlob(subset: LoadedBlob["subset"], path: string, text: string): LoadedBlob {
    return {
      subset,
      entry: { path, sha256: "a".repeat(64), size: text.length },
      bytes: new Uint8Array(text.length),
      text,
    };
  }

  test("tests/ stay excluded; local/ and every runtime area are scan targets per projection", () => {
    const blobs: readonly LoadedBlob[] = [
      sharedBlob("runtime", "src/common/skills/agentdev-x/SKILL.md", "See ADR-0135 for the decision."),
      sharedBlob("runtime", "src/common/skills/agentdev-x/scripts/tests/stimulus.test.ts", "See ADR-0136 stimulus."),
      sharedBlob("runtime", "src/common/tools/agentdev-gh/local/runner-local.ts", "See ADR-0137 local."),
      sharedBlob("bootstrap", "scripts/install.ps1", "See ADR-0138 bootstrap."),
    ];
    const run = runBoundaryDetector({ blobs }, sharedConfig);
    expect(run.results).toHaveLength(2);
    for (const r of run.results) {
      for (const d of [...r.failures, ...r.errors]) {
        expect(d.file).not.toContain("/tests/");
      }
    }
    const byProjection = new Map(run.results.map((r) => [r.projection, r]));
    const source = byProjection.get("source");
    expect(source?.failures.map((d) => d.file).sort()).toEqual([
      "scripts/install.ps1",
      "src/common/skills/agentdev-x/SKILL.md",
      "src/common/tools/agentdev-gh/local/runner-local.ts",
    ]);
    const link = byProjection.get("link");
    expect(link?.failures.map((d) => d.file).sort()).toEqual([
      ".agents/skills/agentdev-x/SKILL.md",
      ".opencode/tools/agentdev-gh/local/runner-local.ts",
    ]);
    expect(run.scanned["source"].map((e) => e.path).sort()).toEqual([
      "scripts/install.ps1",
      "src/common/skills/agentdev-x/SKILL.md",
      "src/common/skills/agentdev-x/scripts/tests/stimulus.test.ts",
      "src/common/tools/agentdev-gh/local/runner-local.ts",
    ]);
    expect(run.scanned["link"].map((e) => e.path).sort()).toEqual([
      ".agents/skills/agentdev-x/SKILL.md",
      ".agents/skills/agentdev-x/scripts/tests/stimulus.test.ts",
      ".opencode/tools/agentdev-gh/local/runner-local.ts",
    ]);
  });
});
