import { describe, expect, it } from "vitest";
import {
  BACKUP_SCHEMA,
  BACKUP_VERSION,
  buildBackup,
  parseBackup,
  type ActivityMap,
  type ProgressMap,
} from "./storage";
import type { Conversation } from "@/lib/types";

const progress: ProgressMap = {
  "linear-regression": {
    completedSections: ["objectives", "intuition"],
    quizCorrect: 2,
    quizTotal: 3,
    lastSectionId: "intuition",
    updatedAt: 1766650000000,
  },
};

const activity: ActivityMap = {
  "2026-12-25": { sections: 2, quizzes: 1, courseSlugs: ["linear-regression"] },
};

const conversations: Conversation[] = [
  {
    id: "conv-1",
    title: "Linear Regression",
    context: { courseSlug: "linear-regression", courseTitle: "线性回归" },
    messages: [
      { id: "m1", role: "user", content: "什么是最小二乘？", mode: "intuitive", createdAt: 1 },
      { id: "m2", role: "assistant", content: "回答", createdAt: 2 },
    ],
    updatedAt: 3,
  },
];

describe("parseBackup", () => {
  it("round-trips a valid backup file", () => {
    const file = buildBackup(progress, activity, conversations, 1766650000000);
    const parsed = parseBackup(JSON.stringify(file));
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.data.progress).toEqual(progress);
    expect(parsed.data.activity).toEqual(activity);
    expect(parsed.data.conversations).toEqual(conversations);
  });

  it("rejects malformed JSON and foreign files", () => {
    expect(parseBackup("{not json")).toEqual({ ok: false, error: "not_json" });
    expect(parseBackup("{}")).toEqual({ ok: false, error: "invalid_format" });
    expect(parseBackup(JSON.stringify({ schema: "other", version: 1 }))).toEqual({
      ok: false,
      error: "invalid_format",
    });
    expect(parseBackup([])).toEqual({ ok: false, error: "invalid_format" });
  });

  it("rejects unsupported versions", () => {
    const file = buildBackup(progress, activity, conversations);
    expect(parseBackup({ ...file, version: 999 })).toEqual({
      ok: false,
      error: "unsupported_version",
    });
  });

  it("rejects tampered progress / activity / conversation shapes", () => {
    const file = buildBackup(progress, activity, conversations);
    const base = JSON.parse(JSON.stringify(file)) as Record<string, unknown>;

    expect(parseBackup({ ...base, schema: BACKUP_SCHEMA, version: BACKUP_VERSION, progress: [] })).toEqual({
      ok: false,
      error: "invalid_format",
    });
    expect(
      parseBackup({
        ...base,
        progress: { x: { completedSections: "nope", quizCorrect: 0, quizTotal: 0, updatedAt: 1 } },
      })
    ).toEqual({ ok: false, error: "invalid_format" });
    expect(
      parseBackup({
        ...base,
        activity: { "not-a-date": { sections: 1, quizzes: 0 } },
      })
    ).toEqual({ ok: false, error: "invalid_format" });
    expect(
      parseBackup({
        ...base,
        conversations: [{ id: "c", title: "t", context: {}, messages: [{ id: "m", role: "system", content: "x", createdAt: 1 }], updatedAt: 1 }],
      })
    ).toEqual({ ok: false, error: "invalid_format" });
  });

  it("tolerates optional fields and sanitizes unknown values", () => {
    const file = buildBackup(progress, activity, conversations);
    const res = parseBackup({
      ...file,
      conversations: undefined,
      progress: {
        "linear-regression": {
          completedSections: ["a", "a", "b"],
          quizCorrect: 1,
          quizTotal: 2,
          updatedAt: 5,
        },
      },
      activity: { "2026-12-25": { sections: 1, quizzes: 0 } },
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.progress["linear-regression"].completedSections).toEqual(["a", "b"]);
    expect(res.data.activity["2026-12-25"].courseSlugs).toEqual([]);
    expect(res.data.conversations).toEqual([]);
  });

  it("drops prototype-polluting keys and non-string context values", () => {
    const file = buildBackup(progress, activity, conversations);
    const res = parseBackup({
      ...file,
      conversations: [
        {
          id: "c1",
          title: "t",
          context: { courseSlug: 42, concept: "gradient", __proto__: { polluted: true } },
          messages: [],
          updatedAt: 1,
        },
      ],
    });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data.conversations[0].context).toEqual({ concept: "gradient" });
  });
});
