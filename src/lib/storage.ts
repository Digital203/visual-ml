"use client";

import type { Conversation, TutorMessage } from "@/lib/types";

const PROGRESS_KEY = "vml:progress:v1";
const CONVERSATIONS_KEY = "vml:conversations:v1";

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/* ---------------- Learning progress ---------------- */

export interface CourseProgress {
  completedSections: string[];
  quizCorrect: number;
  quizTotal: number;
  lastSectionId?: string;
  updatedAt: number;
}

export type ProgressMap = Record<string, CourseProgress>;

export function loadProgress(): ProgressMap {
  if (typeof window === "undefined") return {};
  return safeParse<ProgressMap>(
    window.localStorage.getItem(PROGRESS_KEY),
    {}
  );
}

export function saveProgress(map: ProgressMap): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
}

export function markSectionComplete(
  courseSlug: string,
  sectionId: string,
  lastSectionId?: string
): ProgressMap {
  const map = loadProgress();
  const cur: CourseProgress = map[courseSlug] ?? {
    completedSections: [],
    quizCorrect: 0,
    quizTotal: 0,
    updatedAt: Date.now(),
  };
  if (!cur.completedSections.includes(sectionId)) {
    cur.completedSections = [...cur.completedSections, sectionId];
  }
  if (lastSectionId) cur.lastSectionId = lastSectionId;
  cur.updatedAt = Date.now();
  map[courseSlug] = cur;
  saveProgress(map);
  return map;
}

export function recordQuizResult(
  courseSlug: string,
  correct: number,
  total: number
): ProgressMap {
  const map = loadProgress();
  const cur: CourseProgress = map[courseSlug] ?? {
    completedSections: [],
    quizCorrect: 0,
    quizTotal: 0,
    updatedAt: Date.now(),
  };
  cur.quizCorrect = Math.max(cur.quizCorrect, correct);
  cur.quizTotal = total;
  cur.updatedAt = Date.now();
  map[courseSlug] = cur;
  saveProgress(map);
  return map;
}

/* ---------------- Tutor conversations ---------------- */

export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return [];
  return safeParse<Conversation[]>(
    window.localStorage.getItem(CONVERSATIONS_KEY),
    []
  );
}

export function saveConversations(list: Conversation[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(list));
}

export function upsertConversation(conv: Conversation): Conversation[] {
  const list = loadConversations();
  const idx = list.findIndex((c) => c.id === conv.id);
  if (idx >= 0) list[idx] = conv;
  else list.unshift(conv);
  const trimmed = list.slice(0, 40);
  saveConversations(trimmed);
  return trimmed;
}

export function deleteConversation(id: string): Conversation[] {
  const list = loadConversations().filter((c) => c.id !== id);
  saveConversations(list);
  return list;
}

export function makeId(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function makeMessage(
  role: TutorMessage["role"],
  content: string,
  mode?: TutorMessage["mode"]
): TutorMessage {
  return { id: makeId("msg"), role, content, mode, createdAt: Date.now() };
}
