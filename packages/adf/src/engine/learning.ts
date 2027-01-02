import type { AdfStore } from "../core/store.ts";
import {
  LEARNING_CATEGORIES,
  type LearningCategory,
  type LearningRecord,
  isLearningCategory,
} from "../core/types.ts";

export interface RecordLearningInput {
  id: string;
  category: LearningCategory;
  title: string;
  insight: string;
  sourceRef?: string;
}

export function recordLearning(store: AdfStore, input: RecordLearningInput): LearningRecord {
  store.loadConfig();
  if (!isLearningCategory(input.category)) {
    throw new Error(
      `Invalid learning category "${String(input.category)}". Allowed: ${LEARNING_CATEGORIES.join(", ")}.`,
    );
  }
  if (!input.id.trim()) {
    throw new Error("Learning id must be a non-empty string.");
  }
  if (!input.title.trim()) {
    throw new Error("Learning title must be a non-empty string.");
  }
  if (!input.insight.trim()) {
    throw new Error("Learning insight must be a non-empty string.");
  }
  if (store.getLearning(input.id) !== null) {
    throw new Error(`Learning "${input.id}" already exists.`);
  }

  const record: LearningRecord = {
    id: input.id.trim(),
    category: input.category,
    title: input.title.trim(),
    insight: input.insight.trim(),
    ...(input.sourceRef !== undefined && input.sourceRef.trim().length > 0
      ? { sourceRef: input.sourceRef.trim() }
      : {}),
    recordedAt: new Date().toISOString(),
  };
  store.saveLearning(record);
  return record;
}
