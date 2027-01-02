import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { AdfStore } from "../core/store.ts";
import type {
  ArtifactKind,
  TraceGraph,
  TraceLink,
  TraceNode,
  TraceRelation,
  TraceStage,
} from "../core/types.ts";

const VALID_MATRIX: Record<TraceRelation, Partial<Record<ArtifactKind, readonly ArtifactKind[]>>> = {
  resolves: {
    issue: ["requirement"],
  },
  refines: {
    decision: ["requirement", "issue"],
    "design-basic": ["requirement", "issue", "decision"],
    "design-detail": ["design-basic", "decision", "requirement"],
  },
  implements: {
    code: ["design-detail", "design-basic", "decision", "requirement"],
  },
  verifies: {
    "test-unit": ["design-detail", "code"],
    "test-integration": ["design-basic", "decision"],
    "test-system": ["requirement"],
  },
};

export function isValidTraceRelation(
  fromKind: ArtifactKind,
  toKind: ArtifactKind,
  relation: TraceRelation,
): boolean {
  const allowedTargets = VALID_MATRIX[relation]?.[fromKind];
  return allowedTargets !== undefined && allowedTargets.includes(toKind);
}

export interface TraceFinding {
  code: string;
  level: "error" | "warning";
  message: string;
  nodeId?: string;
}

export interface TraceCheckReport {
  ok: boolean;
  stage: TraceStage;
  nodeCount: number;
  linkCount: number;
  errors: TraceFinding[];
  warnings: TraceFinding[];
}

export interface RequirementCoverageItem {
  requirementId: string;
  title?: string;
  downstreamCount: number;
  byKind: Partial<Record<ArtifactKind, string[]>>;
}

export interface TraceCoverageReport {
  requirementCount: number;
  coveredCount: number;
  items: RequirementCoverageItem[];
}

export interface TraceImpactItem {
  id: string;
  kind: ArtifactKind;
  distance: number;
  path?: string;
}

export interface TraceImpactReport {
  targetId: string;
  targetKind: ArtifactKind;
  impacted: TraceImpactItem[];
}

function buildReverseAdjacency(graph: TraceGraph): Map<string, string[]> {
  const rev = new Map<string, string[]>();
  for (const node of graph.nodes) {
    rev.set(node.id, []);
  }
  for (const link of graph.links) {
    const arr = rev.get(link.to);
    if (arr) {
      arr.push(link.from);
    }
  }
  return rev;
}

function buildForwardAdjacency(graph: TraceGraph): Map<string, string[]> {
  const fwd = new Map<string, string[]>();
  for (const node of graph.nodes) {
    fwd.set(node.id, []);
  }
  for (const link of graph.links) {
    const arr = fwd.get(link.from);
    if (arr) {
      arr.push(link.to);
    }
  }
  return fwd;
}

function hasCycleFrom(fwd: Map<string, string[]>, start: string, target: string): boolean {
  const visited = new Set<string>();
  const stack = [start];
  while (stack.length > 0) {
    const cur = stack.pop()!;
    if (cur === target) {
      return true;
    }
    if (visited.has(cur)) {
      continue;
    }
    visited.add(cur);
    const nexts = fwd.get(cur) ?? [];
    for (const next of nexts) {
      if (!visited.has(next)) {
        stack.push(next);
      }
    }
  }
  return false;
}

function detectCycleNodes(graph: TraceGraph): string[] {
  const fwd = buildForwardAdjacency(graph);
  const state = new Map<string, 0 | 1 | 2>();
  const cycleSet = new Set<string>();

  function dfs(nodeId: string): void {
    state.set(nodeId, 1);
    for (const next of fwd.get(nodeId) ?? []) {
      const s = state.get(next) ?? 0;
      if (s === 1) {
        cycleSet.add(nodeId);
        cycleSet.add(next);
      } else if (s === 0) {
        dfs(next);
      }
    }
    state.set(nodeId, 2);
  }

  for (const node of graph.nodes) {
    if ((state.get(node.id) ?? 0) === 0) {
      dfs(node.id);
    }
  }
  return [...cycleSet].sort();
}

export function addTraceNode(store: AdfStore, node: TraceNode): TraceNode {
  if (!node.id.trim()) {
    throw new Error("Trace node id must be a non-empty string.");
  }
  const graph = store.loadTraceGraph();
  if (graph.nodes.some((n) => n.id === node.id)) {
    throw new Error(`Trace node "${node.id}" already exists.`);
  }
  const created: TraceNode = {
    id: node.id.trim(),
    kind: node.kind,
    ...(node.title !== undefined ? { title: node.title } : {}),
    ...(node.path !== undefined ? { path: node.path } : {}),
  };
  graph.nodes.push(created);
  graph.nodes.sort((a, b) => a.id.localeCompare(b.id));
  store.saveTraceGraph(graph);
  return created;
}

export function addTraceLink(
  store: AdfStore,
  input: { from: string; to: string; relation: TraceRelation },
): TraceLink {
  if (input.from === input.to) {
    throw new Error(`Self-loop link is not allowed: "${input.from}" -> "${input.to}".`);
  }
  const graph = store.loadTraceGraph();
  const fromNode = graph.nodes.find((n) => n.id === input.from);
  const toNode = graph.nodes.find((n) => n.id === input.to);
  if (!fromNode) {
    throw new Error(`Trace source node "${input.from}" not found.`);
  }
  if (!toNode) {
    throw new Error(`Trace target node "${input.to}" not found.`);
  }
  if (!isValidTraceRelation(fromNode.kind, toNode.kind, input.relation)) {
    throw new Error(
      `Invalid trace relation: ${fromNode.kind} --${input.relation}--> ${toNode.kind} is not allowed.`,
    );
  }
  if (
    graph.links.some(
      (l) => l.from === input.from && l.to === input.to && l.relation === input.relation,
    )
  ) {
    throw new Error(
      `Duplicate trace link: "${input.from}" --${input.relation}--> "${input.to}".`,
    );
  }
  const fwd = buildForwardAdjacency(graph);
  if (hasCycleFrom(fwd, input.to, input.from)) {
    throw new Error(
      `Adding link "${input.from}" -> "${input.to}" would introduce a cycle in the trace graph.`,
    );
  }

  const link: TraceLink = {
    from: input.from,
    fromKind: fromNode.kind,
    to: input.to,
    toKind: toNode.kind,
    relation: input.relation,
  };
  graph.links.push(link);
  store.saveTraceGraph(graph);
  return link;
}

export function removeTraceLink(
  store: AdfStore,
  input: { from: string; to: string; relation: TraceRelation },
): TraceLink {
  const graph = store.loadTraceGraph();
  const idx = graph.links.findIndex(
    (l) => l.from === input.from && l.to === input.to && l.relation === input.relation,
  );
  if (idx === -1) {
    throw new Error(
      `Trace link not found: "${input.from}" --${input.relation}--> "${input.to}".`,
    );
  }
  const [removed] = graph.links.splice(idx, 1);
  store.saveTraceGraph(graph);
  return removed;
}

export function removeTraceNode(store: AdfStore, id: string): TraceNode {
  const graph = store.loadTraceGraph();
  const idx = graph.nodes.findIndex((n) => n.id === id);
  if (idx === -1) {
    throw new Error(`Trace node "${id}" not found.`);
  }
  const attachedLinks = graph.links.filter((l) => l.from === id || l.to === id);
  if (attachedLinks.length > 0) {
    throw new Error(
      `Cannot remove trace node "${id}": ${attachedLinks.length} link(s) still reference it. Remove those links first.`,
    );
  }
  const [removed] = graph.nodes.splice(idx, 1);
  store.saveTraceGraph(graph);
  return removed;
}

export function checkTraceGraph(store: AdfStore): TraceCheckReport {
  const config = store.loadConfig();
  const graph = store.loadTraceGraph();
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const errors: TraceFinding[] = [];
  const warnings: TraceFinding[] = [];

  for (const link of graph.links) {
    const fromNode = nodeMap.get(link.from);
    const toNode = nodeMap.get(link.to);
    if (!fromNode || !toNode) {
      errors.push({
        code: "dangling-link",
        level: "error",
        message: `Dangling link "${link.from}" --${link.relation}--> "${link.to}"`,
      });
      continue;
    }
    if (!isValidTraceRelation(fromNode.kind, toNode.kind, link.relation)) {
      errors.push({
        code: "invalid-relation",
        level: "error",
        message: `Invalid relation ${fromNode.kind} --${link.relation}--> ${toNode.kind} (${link.from} -> ${link.to})`,
      });
    }
  }

  const cycleNodes = detectCycleNodes(graph);
  if (cycleNodes.length > 0) {
    errors.push({
      code: "cycle-detected",
      level: "error",
      message: `Cycle detected involving nodes: ${cycleNodes.join(", ")}`,
    });
  }

  const outgoingCount = new Map<string, number>();
  for (const link of graph.links) {
    outgoingCount.set(link.from, (outgoingCount.get(link.from) ?? 0) + 1);
  }

  for (const node of graph.nodes) {
    if (node.path !== undefined) {
      const absPath = resolve(store.paths.root, node.path);
      if (!existsSync(absPath)) {
        errors.push({
          code: "missing-path",
          level: "error",
          nodeId: node.id,
          message: `Node "${node.id}" references missing path "${node.path}"`,
        });
      }
    }
    if (node.kind !== "requirement" && (outgoingCount.get(node.id) ?? 0) === 0) {
      errors.push({
        code: "orphan-artifact",
        level: "error",
        nodeId: node.id,
        message: `Node "${node.id}" (${node.kind}) has no upstream rationale link.`,
      });
    }
  }

  const rev = buildReverseAdjacency(graph);
  for (const node of graph.nodes) {
    if (node.kind === "requirement") {
      const downstream = collectDownstream(rev, node.id);
      if (downstream.size === 0) {
        warnings.push({
          code: "uncovered-requirement",
          level: "warning",
          nodeId: node.id,
          message: `Requirement "${node.id}" has no downstream artifacts.`,
        });
      }
    }
  }

  if (config.trace.stage === "v-model") {
    const verifiesByTarget = new Map<string, Set<ArtifactKind>>();
    for (const link of graph.links) {
      if (link.relation === "verifies") {
        let set = verifiesByTarget.get(link.to);
        if (!set) {
          set = new Set<ArtifactKind>();
          verifiesByTarget.set(link.to, set);
        }
        set.add(link.fromKind);
      }
    }

    for (const node of graph.nodes) {
      const verifiers = verifiesByTarget.get(node.id) ?? new Set<ArtifactKind>();
      if (node.kind === "requirement" && !verifiers.has("test-system")) {
        warnings.push({
          code: "missing-system-test",
          level: "warning",
          nodeId: node.id,
          message: `Requirement "${node.id}" lacks a test-system verifies link.`,
        });
      } else if (
        (node.kind === "design-basic" || node.kind === "decision") &&
        !verifiers.has("test-integration")
      ) {
        warnings.push({
          code: "missing-integration-test",
          level: "warning",
          nodeId: node.id,
          message: `${node.kind} "${node.id}" lacks a test-integration verifies link.`,
        });
      } else if (
        (node.kind === "design-detail" || node.kind === "code") &&
        !verifiers.has("test-unit")
      ) {
        warnings.push({
          code: "missing-unit-test",
          level: "warning",
          nodeId: node.id,
          message: `${node.kind} "${node.id}" lacks a test-unit verifies link.`,
        });
      }
    }
  }

  return {
    ok: errors.length === 0,
    stage: config.trace.stage,
    nodeCount: graph.nodes.length,
    linkCount: graph.links.length,
    errors,
    warnings,
  };
}

function collectDownstream(rev: Map<string, string[]>, rootId: string): Map<string, number> {
  const distances = new Map<string, number>();
  const queue: Array<{ id: string; dist: number }> = [{ id: rootId, dist: 0 }];
  while (queue.length > 0) {
    const { id, dist } = queue.shift()!;
    for (const next of rev.get(id) ?? []) {
      if (next === rootId || distances.has(next)) {
        continue;
      }
      distances.set(next, dist + 1);
      queue.push({ id: next, dist: dist + 1 });
    }
  }
  return distances;
}

export function computeTraceCoverage(store: AdfStore): TraceCoverageReport {
  const graph = store.loadTraceGraph();
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const rev = buildReverseAdjacency(graph);

  const reqs = graph.nodes.filter((n) => n.kind === "requirement");
  const items: RequirementCoverageItem[] = reqs.map((req) => {
    const downstream = collectDownstream(rev, req.id);
    const byKind: Partial<Record<ArtifactKind, string[]>> = {};
    for (const id of [...downstream.keys()].sort()) {
      const node = nodeMap.get(id);
      if (!node) continue;
      if (!byKind[node.kind]) {
        byKind[node.kind] = [];
      }
      byKind[node.kind]!.push(id);
    }
    return {
      requirementId: req.id,
      ...(req.title !== undefined ? { title: req.title } : {}),
      downstreamCount: downstream.size,
      byKind,
    };
  });

  return {
    requirementCount: reqs.length,
    coveredCount: items.filter((item) => item.downstreamCount > 0).length,
    items,
  };
}

export function computeTraceImpact(store: AdfStore, targetId: string): TraceImpactReport {
  const graph = store.loadTraceGraph();
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const target = nodeMap.get(targetId);
  if (!target) {
    throw new Error(`Trace node "${targetId}" not found.`);
  }
  const rev = buildReverseAdjacency(graph);
  const distances = collectDownstream(rev, targetId);

  const impacted: TraceImpactItem[] = [...distances.entries()]
    .map(([id, distance]) => {
      const node = nodeMap.get(id)!;
      return {
        id,
        kind: node.kind,
        distance,
        ...(node.path !== undefined ? { path: node.path } : {}),
      };
    })
    .sort((a, b) => a.distance - b.distance || a.id.localeCompare(b.id));

  return {
    targetId: target.id,
    targetKind: target.kind,
    impacted,
  };
}
