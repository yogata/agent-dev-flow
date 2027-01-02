import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import {
  type AdfConfig,
  type CaseState,
  DEFAULT_PHASES,
  type DecisionLogRecord,
  type GithubMode,
  type InitiativeState,
  type LearningCategory,
  type LearningRecord,
  type LockState,
  type ThemeRecord,
  type TraceGraph,
  type TraceStage,
  isArtifactKind,
  isGithubMode,
  isTraceRelation,
  isTraceStage,
} from "./types.ts";

export interface InitOptions {
  phases?: string[];
  githubMode?: GithubMode;
  repo?: string;
  traceStage?: TraceStage;
  force?: boolean;
}

export interface StorePaths {
  root: string;
  agentdevDir: string;
  configPath: string;
  engineDir: string;
  initiativesDir: string;
  casesDir: string;
  themesDir: string;
  decisionsDir: string;
  traceDir: string;
  learningsDir: string;
  lockPath: string;
}

function assertValidId(id: string, label: string): void {
  if (!id || !/^[A-Za-z0-9._-]+$/.test(id)) {
    throw new Error(`Invalid ${label}: "${id}"`);
  }
}

function assertValidPhases(phases: unknown): asserts phases is string[] {
  if (!Array.isArray(phases) || phases.length === 0) {
    throw new Error("Config validation failed: phases must be a non-empty array of strings");
  }
  const seen = new Set<string>();
  for (const phase of phases) {
    if (typeof phase !== "string" || phase.trim().length === 0) {
      throw new Error("Config validation failed: each phase must be a non-empty string");
    }
    if (seen.has(phase)) {
      throw new Error(`Config validation failed: duplicate phase "${phase}"`);
    }
    seen.add(phase);
  }
}

function writeJsonUtf8(filePath: string, value: unknown): void {
  const content = `${JSON.stringify(value, null, 2)}\n`;
  writeFileSync(filePath, content, { encoding: "utf8" });
}

function readJsonUtf8<T>(filePath: string, label: string): T {
  let raw: string;
  try {
    raw = readFileSync(filePath, { encoding: "utf8" });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Failed to read ${label} at ${filePath}: ${message}`);
  }
  try {
    return JSON.parse(raw) as T;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Invalid JSON in ${label} at ${filePath}: ${message}`);
  }
}

function validateConfig(raw: unknown): AdfConfig {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new Error("Config validation failed: root must be a JSON object");
  }
  const obj = raw as Record<string, unknown>;
  if (obj.schemaVersion !== 1) {
    throw new Error(`Config validation failed: unsupported schemaVersion "${String(obj.schemaVersion)}"`);
  }
  assertValidPhases(obj.phases);

  if (typeof obj.github !== "object" || obj.github === null || Array.isArray(obj.github)) {
    throw new Error("Config validation failed: github must be an object");
  }
  const github = obj.github as Record<string, unknown>;
  if (!isGithubMode(github.mode)) {
    throw new Error(`Config validation failed: invalid github.mode "${String(github.mode)}"`);
  }
  if (github.repo !== undefined && (typeof github.repo !== "string" || github.repo.trim().length === 0)) {
    throw new Error("Config validation failed: github.repo must be a non-empty string when provided");
  }

  if (typeof obj.trace !== "object" || obj.trace === null || Array.isArray(obj.trace)) {
    throw new Error("Config validation failed: trace must be an object");
  }
  const trace = obj.trace as Record<string, unknown>;
  if (!isTraceStage(trace.stage)) {
    throw new Error(`Config validation failed: invalid trace.stage "${String(trace.stage)}"`);
  }

  return {
    schemaVersion: 1,
    phases: [...obj.phases],
    github: {
      mode: github.mode,
      ...(github.repo !== undefined ? { repo: github.repo } : {}),
    },
    trace: {
      stage: trace.stage,
    },
  };
}

export class AdfStore {
  readonly paths: StorePaths;

  constructor(rootDir: string) {
    const root = resolve(rootDir);
    const agentdevDir = join(root, ".agentdev");
    const engineDir = join(agentdevDir, "engine");
    this.paths = {
      root,
      agentdevDir,
      configPath: join(agentdevDir, "adf.json"),
      engineDir,
      initiativesDir: join(engineDir, "initiatives"),
      casesDir: join(engineDir, "cases"),
      themesDir: join(engineDir, "themes"),
      decisionsDir: join(engineDir, "decisions"),
      traceDir: join(engineDir, "trace"),
      learningsDir: join(engineDir, "learnings"),
      lockPath: join(engineDir, "lock.json"),
    };
  }

  isInitialized(): boolean {
    return existsSync(this.paths.configPath);
  }

  init(opts: InitOptions = {}): AdfConfig {
    if (this.isInitialized() && !opts.force) {
      throw new Error(`Already initialized at ${this.paths.configPath}. Pass --force to overwrite.`);
    }
    if (this.isInitialized() && opts.force && this.readLock() !== null) {
      const current = this.readLock()!;
      throw new Error(
        `Cannot reinitialize while lock is held by "${current.owner}" since ${current.acquiredAt} (reason: ${current.reason})`,
      );
    }

    const phases = opts.phases ?? [...DEFAULT_PHASES];
    const githubMode = opts.githubMode ?? "none";
    const traceStage = opts.traceStage ?? "manufacturing";

    const config = validateConfig({
      schemaVersion: 1,
      phases,
      github: {
        mode: githubMode,
        ...(opts.repo !== undefined ? { repo: opts.repo } : {}),
      },
      trace: {
        stage: traceStage,
      },
    });

    for (const dir of [
      this.paths.agentdevDir,
      this.paths.engineDir,
      this.paths.initiativesDir,
      this.paths.casesDir,
      this.paths.themesDir,
      this.paths.decisionsDir,
      this.paths.traceDir,
      this.paths.learningsDir,
    ]) {
      mkdirSync(dir, { recursive: true });
    }

    writeJsonUtf8(this.paths.configPath, config);
    return config;
  }

  loadConfig(): AdfConfig {
    if (!this.isInitialized()) {
      throw new Error(`ADF is not initialized at ${this.paths.root}. Run "adf init" first.`);
    }
    const raw = readJsonUtf8<unknown>(this.paths.configPath, "adf config");
    return validateConfig(raw);
  }

  saveInitiative(state: InitiativeState): void {
    assertValidId(state.id, "initiative id");
    mkdirSync(this.paths.initiativesDir, { recursive: true });
    writeJsonUtf8(join(this.paths.initiativesDir, `${state.id}.json`), state);
  }

  getInitiative(id: string): InitiativeState | null {
    assertValidId(id, "initiative id");
    const filePath = join(this.paths.initiativesDir, `${id}.json`);
    if (!existsSync(filePath)) {
      return null;
    }
    return readJsonUtf8<InitiativeState>(filePath, "initiative");
  }

  listInitiatives(): InitiativeState[] {
    return this.listJsonDir<InitiativeState>(this.paths.initiativesDir, "initiative");
  }

  saveTheme(theme: ThemeRecord): void {
    assertValidId(theme.id, "theme id");
    mkdirSync(this.paths.themesDir, { recursive: true });
    writeJsonUtf8(join(this.paths.themesDir, `${theme.id}.json`), theme);
  }

  getTheme(id: string): ThemeRecord | null {
    assertValidId(id, "theme id");
    const filePath = join(this.paths.themesDir, `${id}.json`);
    if (!existsSync(filePath)) {
      return null;
    }
    return readJsonUtf8<ThemeRecord>(filePath, "theme");
  }

  listThemes(filter?: { initiativeId?: string; phase?: string }): ThemeRecord[] {
    const items = this.listJsonDir<ThemeRecord>(this.paths.themesDir, "theme");
    if (!filter) {
      return items;
    }
    return items.filter(
      (item) =>
        (filter.initiativeId === undefined || item.initiativeId === filter.initiativeId) &&
        (filter.phase === undefined || item.phase === filter.phase),
    );
  }

  saveDecisionLog(record: DecisionLogRecord): void {
    assertValidId(record.id, "decision log id");
    mkdirSync(this.paths.decisionsDir, { recursive: true });
    writeJsonUtf8(join(this.paths.decisionsDir, `${record.id}.json`), record);
  }

  getDecisionLog(id: string): DecisionLogRecord | null {
    assertValidId(id, "decision log id");
    const filePath = join(this.paths.decisionsDir, `${id}.json`);
    if (!existsSync(filePath)) {
      return null;
    }
    return readJsonUtf8<DecisionLogRecord>(filePath, "decision log");
  }

  listDecisionLogs(filter?: { initiativeId?: string; phase?: string }): DecisionLogRecord[] {
    const items = this.listJsonDir<DecisionLogRecord>(this.paths.decisionsDir, "decision log");
    if (!filter) {
      return items;
    }
    return items.filter(
      (item) =>
        (filter.initiativeId === undefined || item.initiativeId === filter.initiativeId) &&
        (filter.phase === undefined || item.phase === filter.phase),
    );
  }

  saveCase(state: CaseState): void {
    assertValidId(state.id, "case id");
    mkdirSync(this.paths.casesDir, { recursive: true });
    writeJsonUtf8(join(this.paths.casesDir, `${state.id}.json`), state);
  }

  getCase(id: string): CaseState | null {
    assertValidId(id, "case id");
    const filePath = join(this.paths.casesDir, `${id}.json`);
    if (!existsSync(filePath)) {
      return null;
    }
    return readJsonUtf8<CaseState>(filePath, "case");
  }

  listCases(): CaseState[] {
    return this.listJsonDir<CaseState>(this.paths.casesDir, "case");
  }

  loadTraceGraph(): TraceGraph {
    const filePath = join(this.paths.traceDir, "graph.json");
    if (!existsSync(filePath)) {
      return { schemaVersion: 1, nodes: [], links: [] };
    }
    const raw = readJsonUtf8<unknown>(filePath, "trace graph");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`Invalid trace graph at ${filePath}: root must be an object`);
    }
    const obj = raw as Record<string, unknown>;
    if (obj.schemaVersion !== 1) {
      throw new Error(`Invalid trace graph schemaVersion: "${String(obj.schemaVersion)}"`);
    }
    if (!Array.isArray(obj.nodes) || !Array.isArray(obj.links)) {
      throw new Error(`Invalid trace graph at ${filePath}: nodes and links must be arrays`);
    }
    for (const node of obj.nodes) {
      if (typeof node !== "object" || node === null || Array.isArray(node)) {
        throw new Error("Invalid trace graph node: must be an object");
      }
      const n = node as Record<string, unknown>;
      if (typeof n.id !== "string" || !isArtifactKind(n.kind)) {
        throw new Error(`Invalid trace graph node: "${String(n.id)}" / "${String(n.kind)}"`);
      }
    }
    for (const link of obj.links) {
      if (typeof link !== "object" || link === null || Array.isArray(link)) {
        throw new Error("Invalid trace graph link: must be an object");
      }
      const l = link as Record<string, unknown>;
      if (
        typeof l.from !== "string" ||
        typeof l.to !== "string" ||
        !isArtifactKind(l.fromKind) ||
        !isArtifactKind(l.toKind) ||
        !isTraceRelation(l.relation)
      ) {
        throw new Error(`Invalid trace graph link: "${String(l.from)}" -> "${String(l.to)}"`);
      }
    }
    return raw as TraceGraph;
  }

  saveTraceGraph(graph: TraceGraph): void {
    mkdirSync(this.paths.traceDir, { recursive: true });
    writeJsonUtf8(join(this.paths.traceDir, "graph.json"), graph);
  }

  saveLearning(record: LearningRecord): void {
    assertValidId(record.id, "learning id");
    mkdirSync(this.paths.learningsDir, { recursive: true });
    writeJsonUtf8(join(this.paths.learningsDir, `${record.id}.json`), record);
  }

  getLearning(id: string): LearningRecord | null {
    assertValidId(id, "learning id");
    const filePath = join(this.paths.learningsDir, `${id}.json`);
    if (!existsSync(filePath)) {
      return null;
    }
    return readJsonUtf8<LearningRecord>(filePath, "learning");
  }

  listLearnings(category?: LearningCategory): LearningRecord[] {
    const items = this.listJsonDir<LearningRecord>(this.paths.learningsDir, "learning");
    if (category === undefined) {
      return items;
    }
    return items.filter((item) => item.category === category);
  }

  readLock(): LockState | null {
    if (!existsSync(this.paths.lockPath)) {
      return null;
    }
    const raw = readJsonUtf8<unknown>(this.paths.lockPath, "lock");
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
      throw new Error(`Invalid lock state at ${this.paths.lockPath}`);
    }
    const obj = raw as Record<string, unknown>;
    if (typeof obj.owner !== "string" || typeof obj.reason !== "string" || typeof obj.acquiredAt !== "string") {
      throw new Error(`Invalid lock fields at ${this.paths.lockPath}`);
    }
    return {
      owner: obj.owner,
      reason: obj.reason,
      acquiredAt: obj.acquiredAt,
    };
  }

  acquireLock(owner: string, reason: string): LockState {
    if (!owner.trim()) {
      throw new Error("Lock owner must be a non-empty string");
    }
    const current = this.readLock();
    if (current !== null) {
      throw new Error(
        `Lock already held by "${current.owner}" since ${current.acquiredAt} (reason: ${current.reason})`,
      );
    }
    mkdirSync(this.paths.engineDir, { recursive: true });
    const next: LockState = {
      owner,
      reason,
      acquiredAt: new Date().toISOString(),
    };
    writeJsonUtf8(this.paths.lockPath, next);
    return next;
  }

  releaseLock(owner: string): void {
    const current = this.readLock();
    if (current === null) {
      return;
    }
    if (current.owner !== owner) {
      throw new Error(`Cannot release lock held by "${current.owner}" (requested by "${owner}")`);
    }
    unlinkSync(this.paths.lockPath);
  }

  withLock<T>(owner: string, reason: string, fn: () => T): T {
    this.acquireLock(owner, reason);
    try {
      return fn();
    } finally {
      this.releaseLock(owner);
    }
  }

  private listJsonDir<T>(dir: string, label: string): T[] {
    if (!existsSync(dir)) {
      return [];
    }
    const entries = readdirSync(dir)
      .filter((name) => name.endsWith(".json"))
      .sort();
    return entries.map((name) => readJsonUtf8<T>(join(dir, name), label));
  }
}
