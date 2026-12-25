"use client";

import type { Conversation, TutorMessage } from "@/lib/types";

const PROGRESS_KEY = "vml:progress:v1";
const CONVERSATIONS_KEY = "vml:conversations:v1";
const ACTIVITY_KEY = "vml:activity:v1";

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
    logActivity("section");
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
  logActivity("quiz");
  return map;
}

/** Remember where the learner is without touching completion state, so the next
 *  visit can resume in place. */
export function touchCourse(courseSlug: string, sectionId: string): ProgressMap {
  logActivity("course", courseSlug);
  const map = loadProgress();
  const cur: CourseProgress = map[courseSlug] ?? {
    completedSections: [],
    quizCorrect: 0,
    quizTotal: 0,
    updatedAt: Date.now(),
  };
  if (cur.lastSectionId === sectionId) return map;
  cur.lastSectionId = sectionId;
  cur.updatedAt = Date.now();
  map[courseSlug] = cur;
  saveProgress(map);
  return map;
}

/** The section a learner should be dropped into: the last one they opened, as
 *  long as it still exists in the course. */
export function resumeSection(
  progress: ProgressMap,
  courseSlug: string,
  sectionIds: string[]
): string | undefined {
  const last = progress[courseSlug]?.lastSectionId;
  return last && sectionIds.includes(last) ? last : undefined;
}

/* ---------------- Activity log (drives the stats page) ---------------- */

export interface DayActivity {
  /** sections marked complete that day */
  sections: number;
  /** quizzes submitted that day */
  quizzes: number;
  /** distinct courses opened that day */
  courseSlugs: string[];
}

/** dateKey (local YYYY-MM-DD) → that day's activity */
export type ActivityMap = Record<string, DayActivity>;

export function loadActivity(): ActivityMap {
  if (typeof window === "undefined") return {};
  return safeParse<ActivityMap>(window.localStorage.getItem(ACTIVITY_KEY), {});
}

export function saveActivity(map: ActivityMap): void {
  if (typeof window === "undefined") return;
  // keep the trailing 180 days
  const keys = Object.keys(map).sort();
  if (keys.length > 180) {
    for (const k of keys.slice(0, keys.length - 180)) delete map[k];
  }
  window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(map));
}

export function dateKey(ts = Date.now()): string {
  const d = new Date(ts);
  const m = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

type ActivityKind = "section" | "quiz" | "course";

export function logActivity(kind: ActivityKind, courseSlug?: string): ActivityMap {
  const map = loadActivity();
  const key = dateKey();
  const day: DayActivity = map[key] ?? { sections: 0, quizzes: 0, courseSlugs: [] };
  if (kind === "section") day.sections += 1;
  if (kind === "quiz") day.quizzes += 1;
  if (kind === "course" && courseSlug && !day.courseSlugs.includes(courseSlug)) {
    day.courseSlugs = [...day.courseSlugs, courseSlug];
  }
  map[key] = day;
  saveActivity(map);
  return map;
}

export interface LearningStats {
  /** courses touched at all */
  startedCourses: number;
  finishedCourses: number;
  sectionsCompleted: number;
  totalSections: number;
  quizCorrect: number;
  quizTotal: number;
  /** courses studied but not finished */
  inProgress: number;
  /** days with any activity */
  activeDays: number;
  /** consecutive days up to today (or yesterday) with activity */
  streak: number;
  /** last 14 days, oldest first */
  recent: { key: string; label: string; sections: number; quizzes: number; courses: number }[];
  /** most recent activity timestamp, or null */
  lastActiveAt: number | null;
}

export function computeStats(
  progress: ProgressMap,
  courses: { slug: string; sectionCount: number }[],
  activityArg?: ActivityMap
): LearningStats {
  const activity = activityArg ?? loadActivity();
  const bySlug = new Map(courses.map((c) => [c.slug, c]));
  let sectionsCompleted = 0;
  let finished = 0;
  let inProgress = 0;
  let quizCorrect = 0;
  let quizTotal = 0;

  for (const [slug, p] of Object.entries(progress)) {
    const c = bySlug.get(slug);
    if (!c) continue;
    const done = Math.min(p.completedSections.length, c.sectionCount);
    sectionsCompleted += done;
    quizCorrect += p.quizCorrect;
    quizTotal += p.quizTotal;
    if (done >= c.sectionCount) finished += 1;
    else if (done > 0 || p.lastSectionId) inProgress += 1;
  }
  // total sections across the whole catalogue drives the headline progress
  const catalogueSections = courses.reduce((a, c) => a + c.sectionCount, 0);

  const days = Object.keys(activity).sort();
  const activeDays = days.filter((d) => {
    const a = activity[d];
    return a && (a.sections > 0 || a.quizzes > 0 || (a.courseSlugs?.length ?? 0) > 0);
  }).length;

  // streak: walk backwards from today; yesterday counts so an untouched-today
  // day does not break an ongoing streak
  let streak = 0;
  const cursor = new Date();
  if (!activity[dateKey(cursor.getTime())]) cursor.setDate(cursor.getDate() - 1);
  for (;;) {
    const k = dateKey(cursor.getTime());
    const a = activity[k];
    if (a && (a.sections > 0 || a.quizzes > 0 || (a.courseSlugs?.length ?? 0) > 0)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else break;
  }

  const recent: LearningStats["recent"] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dateKey(d.getTime());
    const a = activity[key];
    recent.push({
      key,
      label: `${d.getMonth() + 1}/${d.getDate()}`,
      sections: a?.sections ?? 0,
      quizzes: a?.quizzes ?? 0,
      courses: a?.courseSlugs?.length ?? 0,
    });
  }

  const lastAt = Object.values(progress).reduce(
    (max, p) => Math.max(max, p.updatedAt ?? 0),
    0
  );

  return {
    startedCourses: finished + inProgress,
    finishedCourses: finished,
    sectionsCompleted,
    totalSections: catalogueSections,
    quizCorrect,
    quizTotal,
    inProgress,
    activeDays,
    streak,
    recent,
    lastActiveAt: lastAt || null,
  };
}

export function clearAllLearning(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PROGRESS_KEY);
  window.localStorage.removeItem(ACTIVITY_KEY);
  window.localStorage.removeItem(`${ACTIVITY_KEY}:courses`);
  window.localStorage.removeItem(CONVERSATIONS_KEY);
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

/* ---------------- Backup: export / import ---------------- */

export const BACKUP_SCHEMA = "vml-backup";
export const BACKUP_VERSION = 1;
const MAX_BACKUP_CHARS = 2 * 1024 * 1024;

export interface BackupData {
  progress: ProgressMap;
  activity: ActivityMap;
  conversations: Conversation[];
}

export interface BackupFile extends BackupData {
  schema: typeof BACKUP_SCHEMA;
  version: number;
  app: "visual-ml";
  exportedAt: string;
}

export type BackupParseResult =
  | { ok: true; data: BackupData }
  | { ok: false; error: "not_json" | "invalid_format" | "unsupported_version" };

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isNonNegativeInt(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

const TUTOR_MODES_SET = new Set([
  "intuitive",
  "mathematical",
  "visual",
  "code",
  "example",
  "test",
]);

const TUTOR_CONTEXT_FIELDS = [
  "courseSlug",
  "courseTitle",
  "chapterId",
  "chapterTitle",
  "concept",
  "visualDescription",
] as const;

function sanitizeProgress(raw: unknown): ProgressMap | null {
  if (!isRecord(raw)) return null;
  const out: ProgressMap = {};
  for (const [slug, value] of Object.entries(raw)) {
    if (!slug || !isRecord(value)) return null;
    const { completedSections, quizCorrect, quizTotal, lastSectionId, updatedAt } = value;
    if (!isStringArray(completedSections)) return null;
    if (!isNonNegativeInt(quizCorrect) || !isNonNegativeInt(quizTotal)) return null;
    if (!isFiniteNumber(updatedAt)) return null;
    if (lastSectionId !== undefined && typeof lastSectionId !== "string") return null;
    out[slug] = {
      completedSections: Array.from(new Set(completedSections)),
      quizCorrect,
      quizTotal,
      ...(lastSectionId !== undefined ? { lastSectionId } : {}),
      updatedAt,
    };
  }
  return out;
}

function sanitizeActivity(raw: unknown): ActivityMap | null {
  if (!isRecord(raw)) return null;
  const out: ActivityMap = {};
  for (const [day, value] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isRecord(value)) return null;
    const { sections, quizzes, courseSlugs } = value;
    if (!isNonNegativeInt(sections) || !isNonNegativeInt(quizzes)) return null;
    if (courseSlugs !== undefined && !isStringArray(courseSlugs)) return null;
    out[day] = { sections, quizzes, courseSlugs: courseSlugs ?? [] };
  }
  return out;
}

function sanitizeConversations(raw: unknown): Conversation[] | null {
  if (raw === undefined) return [];
  if (!Array.isArray(raw)) return null;
  const out: Conversation[] = [];
  for (const item of raw) {
    if (!isRecord(item)) return null;
    const { id, title, context, messages, updatedAt } = item;
    if (typeof id !== "string" || !id) return null;
    if (typeof title !== "string") return null;
    if (!isFiniteNumber(updatedAt)) return null;
    if (!isRecord(context)) return null;
    const cleanContext: Conversation["context"] = {};
    for (const key of TUTOR_CONTEXT_FIELDS) {
      const value = context[key];
      if (typeof value === "string") cleanContext[key] = value;
    }
    if (!Array.isArray(messages)) return null;
    const cleanMessages: TutorMessage[] = [];
    for (const msg of messages) {
      if (!isRecord(msg)) return null;
      const { id: msgId, role, content, mode, createdAt } = msg;
      if (typeof msgId !== "string" || typeof content !== "string") return null;
      if (role !== "user" && role !== "assistant") return null;
      if (!isFiniteNumber(createdAt)) return null;
      cleanMessages.push({
        id: msgId,
        role,
        content,
        ...(typeof mode === "string" && TUTOR_MODES_SET.has(mode)
          ? { mode: mode as TutorMessage["mode"] }
          : {}),
        createdAt,
      });
    }
    out.push({
      id,
      title: title.slice(0, 200),
      context: cleanContext,
      messages: cleanMessages,
      updatedAt,
    });
    if (out.length >= 40) break;
  }
  return out;
}

export function buildBackup(
  progress: ProgressMap,
  activity: ActivityMap,
  conversations: Conversation[],
  exportedAt = Date.now()
): BackupFile {
  return {
    schema: BACKUP_SCHEMA,
    version: BACKUP_VERSION,
    app: "visual-ml",
    exportedAt: new Date(exportedAt).toISOString(),
    progress,
    activity,
    conversations,
  };
}

/** Strictly validate a backup payload (string or parsed object). Pure — no storage I/O. */
export function parseBackup(input: string | unknown): BackupParseResult {
  let raw: unknown = input;
  if (typeof input === "string") {
    if (input.length > MAX_BACKUP_CHARS) return { ok: false, error: "invalid_format" };
    try {
      raw = JSON.parse(input);
    } catch {
      return { ok: false, error: "not_json" };
    }
  }
  if (!isRecord(raw)) return { ok: false, error: "invalid_format" };
  if (raw.schema !== BACKUP_SCHEMA) return { ok: false, error: "invalid_format" };
  if (raw.version !== BACKUP_VERSION) return { ok: false, error: "unsupported_version" };

  const progress = sanitizeProgress(raw.progress);
  const activity = sanitizeActivity(raw.activity);
  const conversations = sanitizeConversations(raw.conversations);
  if (!progress || !activity || !conversations) {
    return { ok: false, error: "invalid_format" };
  }
  return { ok: true, data: { progress, activity, conversations } };
}

/** Serialize everything stored locally into a downloadable backup file. */
export function exportLearningBackup(): { json: string; filename: string } {
  const exportedAt = Date.now();
  const file = buildBackup(loadProgress(), loadActivity(), loadConversations(), exportedAt);
  return {
    json: JSON.stringify(file, null, 2),
    filename: `visual-ml-backup-${dateKey(exportedAt)}.json`,
  };
}

/** Validate, then replace local progress, activity and conversations with the backup. */
export function importLearningBackup(input: string): BackupParseResult {
  const result = parseBackup(input);
  if (!result.ok) return result;
  saveProgress(result.data.progress);
  saveActivity(result.data.activity);
  saveConversations(result.data.conversations);
  return result;
}
