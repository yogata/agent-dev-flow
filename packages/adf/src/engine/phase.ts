import { createHash } from "node:crypto";
import type { AdfStore } from "../core/store.ts";
import type {
  DecisionLogRecord,
  DecisionSource,
  InitiativeState,
  ThemeRecord,
  TransitionRecord,
} from "../core/types.ts";

function uniqueStrings(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const item = raw.trim();
    if (item.length === 0 || seen.has(item)) {
      continue;
    }
    seen.add(item);
    out.push(item);
  }
  return out;
}

export interface StartInitiativeInput {
  id: string;
  title: string;
  targetVersion: string;
  initialPhase?: string;
}

export function startInitiative(store: AdfStore, input: StartInitiativeInput): InitiativeState {
  const config = store.loadConfig();
  if (store.getInitiative(input.id) !== null) {
    throw new Error(`Initiative "${input.id}" already exists.`);
  }
  if (!input.title.trim()) {
    throw new Error("Initiative title must be a non-empty string.");
  }
  if (!input.targetVersion.trim()) {
    throw new Error("Initiative targetVersion must be a non-empty string.");
  }

  const initialPhase = input.initialPhase ?? config.phases[0];
  if (!config.phases.includes(initialPhase)) {
    throw new Error(
      `Invalid initial phase "${initialPhase}". Configured phases: ${config.phases.join(", ")}`,
    );
  }

  const state: InitiativeState = {
    id: input.id,
    title: input.title.trim(),
    targetVersion: input.targetVersion.trim(),
    currentPhase: initialPhase,
    terminated: false,
    transitions: [],
    updatedAt: new Date().toISOString(),
  };
  store.saveInitiative(state);
  return state;
}

export interface AddThemeInput {
  id: string;
  initiativeId: string;
  title: string;
  isCandidate?: boolean;
  unresolved?: string[];
}

export function addTheme(store: AdfStore, input: AddThemeInput): ThemeRecord {
  const initiative = store.getInitiative(input.initiativeId);
  if (initiative === null) {
    throw new Error(`Initiative "${input.initiativeId}" not found.`);
  }
  if (initiative.terminated) {
    throw new Error(`Initiative "${input.initiativeId}" is terminated; cannot add theme "${input.id}".`);
  }
  if (store.getTheme(input.id) !== null) {
    throw new Error(`Theme "${input.id}" already exists.`);
  }
  if (!input.title.trim()) {
    throw new Error("Theme title must be a non-empty string.");
  }

  const theme: ThemeRecord = {
    id: input.id,
    initiativeId: initiative.id,
    phase: initiative.currentPhase,
    title: input.title.trim(),
    isCandidate: input.isCandidate ?? false,
    status: "active",
    unresolved: uniqueStrings(input.unresolved ?? []),
    updatedAt: new Date().toISOString(),
  };
  store.saveTheme(theme);
  return theme;
}

export interface RetireThemeInput {
  id: string;
  action: "merged" | "deprecated";
  successorIds?: string[];
  reason: string;
}

export function retireTheme(
  store: AdfStore,
  input: RetireThemeInput,
): { retired: ThemeRecord; updatedSuccessors: ThemeRecord[] } {
  const reason = input.reason.trim();
  if (!reason) {
    throw new Error("Retire reason must be a non-empty string.");
  }
  const theme = store.getTheme(input.id);
  if (theme === null) {
    throw new Error(`Theme "${input.id}" not found.`);
  }
  if (theme.status !== "active") {
    throw new Error(`Theme "${input.id}" is already "${theme.status}".`);
  }

  const successorIds = uniqueStrings(input.successorIds ?? []);
  if (input.action === "merged" && successorIds.length === 0) {
    throw new Error(`Retiring theme "${input.id}" with action "merged" requires at least one successorId.`);
  }

  const successors: ThemeRecord[] = [];
  for (const sid of successorIds) {
    if (sid === theme.id) {
      throw new Error(`Theme "${theme.id}" cannot list itself as a successor.`);
    }
    const successor = store.getTheme(sid);
    if (successor === null) {
      throw new Error(`Successor theme "${sid}" not found.`);
    }
    if (successor.status !== "active") {
      throw new Error(`Successor theme "${sid}" is not active (status="${successor.status}").`);
    }
    successors.push(successor);
  }

  const now = new Date().toISOString();
  const updatedSuccessors: ThemeRecord[] = [];
  if (theme.unresolved.length > 0 && successors.length > 0) {
    for (const successor of successors) {
      const mergedUnresolved = uniqueStrings([...successor.unresolved, ...theme.unresolved]);
      const updated: ThemeRecord = {
        ...successor,
        unresolved: mergedUnresolved,
        updatedAt: now,
      };
      store.saveTheme(updated);
      updatedSuccessors.push(updated);
    }
  }

  const retired: ThemeRecord = {
    ...theme,
    status: input.action,
    ...(successorIds.length > 0 ? { successorIds } : {}),
    reason,
    updatedAt: now,
  };
  store.saveTheme(retired);

  return { retired, updatedSuccessors };
}

export interface ApplyAdoptionInput {
  id: string;
  initiativeId: string;
  approvedBy: string;
  summary: string;
  source?: DecisionSource;
  affectedArtifacts?: string[];
}

export function applyAdoption(
  store: AdfStore,
  input: ApplyAdoptionInput,
): { record: DecisionLogRecord; duplicate: boolean } {
  const approvedBy = input.approvedBy.trim();
  const summary = input.summary.trim();
  if (!approvedBy) {
    throw new Error("Adoption requires non-empty approvedBy.");
  }
  if (!summary) {
    throw new Error("Adoption requires non-empty summary.");
  }

  const initiative = store.getInitiative(input.initiativeId);
  if (initiative === null) {
    throw new Error(`Initiative "${input.initiativeId}" not found.`);
  }

  const source: DecisionSource = input.source ?? "direct-user";
  const affectedArtifacts = uniqueStrings(input.affectedArtifacts ?? []).sort();
  const bodyDigest = createHash("sha256")
    .update(
      JSON.stringify({
        initiativeId: initiative.id,
        phase: initiative.currentPhase,
        source,
        approvedBy,
        summary,
        affectedArtifacts,
      }),
      "utf8",
    )
    .digest("hex");

  const existing = store.getDecisionLog(input.id);
  if (existing !== null) {
    if (existing.bodyDigest === bodyDigest) {
      return { record: existing, duplicate: true };
    }
    throw new Error(
      `Decision log "${input.id}" already exists with different content (digest mismatch). Refusing to overwrite.`,
    );
  }

  const record: DecisionLogRecord = {
    id: input.id,
    initiativeId: initiative.id,
    phase: initiative.currentPhase,
    source,
    approvedBy,
    summary,
    affectedArtifacts,
    bodyDigest,
    recordedAt: new Date().toISOString(),
  };
  store.saveDecisionLog(record);
  return { record, duplicate: false };
}

export interface TransitionPhaseInput {
  initiativeId: string;
  approvedBy: string;
  toPhase?: string;
  adopted?: string[];
  upstreamConstraints?: string[];
  unresolved?: string[];
  candidates?: string[];
}

export function transitionPhase(
  store: AdfStore,
  input: TransitionPhaseInput,
): { initiative: InitiativeState; transition: TransitionRecord; duplicate: boolean } {
  const approvedBy = input.approvedBy.trim();
  if (!approvedBy) {
    throw new Error("Phase transition requires explicit user approval (approvedBy).");
  }

  const config = store.loadConfig();
  const initiative = store.getInitiative(input.initiativeId);
  if (initiative === null) {
    throw new Error(`Initiative "${input.initiativeId}" not found.`);
  }

  const fromPhase = initiative.currentPhase;
  const fromIdx = config.phases.indexOf(fromPhase);
  if (fromIdx === -1) {
    throw new Error(`Current phase "${fromPhase}" is not defined in config.phases.`);
  }

  let resolvedTo: string | null;
  if (input.toPhase !== undefined) {
    const toIdx = config.phases.indexOf(input.toPhase);
    if (toIdx === -1) {
      throw new Error(
        `Target phase "${input.toPhase}" is not defined in config.phases (${config.phases.join(", ")}).`,
      );
    }
    if (toIdx <= fromIdx) {
      const priorMatch = initiative.transitions.find(
        (t) =>
          t.initiativeId === initiative.id &&
          t.targetVersion === initiative.targetVersion &&
          t.toPhase === input.toPhase,
      );
      if (priorMatch !== undefined && !initiative.terminated && input.toPhase === fromPhase) {
        return { initiative, transition: priorMatch, duplicate: true };
      }
      throw new Error(
        `Target phase "${input.toPhase}" must come after current phase "${fromPhase}".`,
      );
    }
    resolvedTo = input.toPhase;
  } else {
    resolvedTo = fromIdx + 1 < config.phases.length ? config.phases[fromIdx + 1] : null;
  }

  const key = `${initiative.id}:${initiative.targetVersion}:${fromPhase}->${resolvedTo ?? "END"}`;
  const existing = initiative.transitions.find((t) => t.key === key);
  if (existing !== undefined) {
    const sameSemantics =
      existing.initiativeId === initiative.id &&
      existing.targetVersion === initiative.targetVersion &&
      existing.fromPhase === fromPhase &&
      existing.toPhase === resolvedTo;
    if (sameSemantics) {
      return { initiative, transition: existing, duplicate: true };
    }
    throw new Error(`Transition key "${key}" conflicts with existing record.`);
  }

  if (initiative.terminated) {
    throw new Error(`Initiative "${initiative.id}" is already terminated.`);
  }

  const phaseThemes = store.listThemes({ initiativeId: initiative.id, phase: fromPhase });
  const activeThemes = phaseThemes.filter((t) => t.status === "active");
  const candidateIds = new Set(phaseThemes.filter((t) => t.isCandidate).map((t) => t.id));
  const adopted = uniqueStrings(input.adopted ?? []);
  for (const adoptedId of adopted) {
    if (candidateIds.has(adoptedId)) {
      throw new Error(`Cannot include candidate theme "${adoptedId}" in adopted items.`);
    }
  }
  const themeUnresolved = activeThemes.flatMap((t) => t.unresolved);

  const transition: TransitionRecord = {
    key,
    initiativeId: initiative.id,
    targetVersion: initiative.targetVersion,
    fromPhase,
    toPhase: resolvedTo,
    recordedAt: new Date().toISOString(),
    carryOver: {
      adopted,
      upstreamConstraints: uniqueStrings(input.upstreamConstraints ?? []),
      unresolved: uniqueStrings([...themeUnresolved, ...(input.unresolved ?? [])]),
      candidates: uniqueStrings(input.candidates ?? []),
    },
  };

  const updated: InitiativeState = {
    ...initiative,
    currentPhase: resolvedTo ?? fromPhase,
    terminated: resolvedTo === null,
    transitions: [...initiative.transitions, transition],
    updatedAt: transition.recordedAt,
  };
  store.saveInitiative(updated);

  return { initiative: updated, transition, duplicate: false };
}
