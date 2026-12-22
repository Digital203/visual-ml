import type { Locale } from "./config";
import type {
  Course,
  CourseSection,
  ExperimentMeta,
  KnowledgeNode,
  Module,
  QuizQuestion,
} from "@/lib/types";

/** Content selection helpers: Chinese is the authored source language, so every
 *  English field is optional and falls back to it. */

export const zhOrEn = (zh: string, en: string | undefined, locale: Locale): string =>
  locale === "en" && en ? en : zh;

/** Course/section titles are authored as "English · 中文" — split them so the
 *  English UI can show only the English half. */
const SPLIT = /\s*·\s*/;
export function pickTitle(
  title: string,
  titleZh: string | undefined,
  titleEn: string | undefined,
  locale: Locale
): string {
  if (locale === "en") {
    if (titleEn) return titleEn;
    const parts = title.split(SPLIT);
    return parts[0].trim() || title;
  }
  if (titleZh) return titleZh;
  const parts = title.split(SPLIT);
  return parts.length > 1 ? parts[parts.length - 1].trim() : title;
}

export function localizedModule(m: Module, locale: Locale) {
  return {
    ...m,
    name: pickTitle(m.title, m.titleZh, undefined, locale),
    desc: zhOrEn(m.description, m.descriptionEn, locale),
  };
}

export function localizedNode(n: KnowledgeNode, locale: Locale) {
  return {
    ...n,
    name: pickTitle(n.title, n.titleZh, undefined, locale),
    desc: zhOrEn(n.summary, n.summaryEn, locale),
  };
}

export function localizedCourse(c: Course, locale: Locale) {
  return {
    ...c,
    name: pickTitle(c.title, c.titleZh, undefined, locale),
    tag: zhOrEn(c.tagline, c.taglineEn, locale),
    desc: zhOrEn(c.description, c.descriptionEn, locale),
  };
}

export function localizedExperiment(e: ExperimentMeta, locale: Locale) {
  return {
    ...e,
    name: pickTitle(e.title, e.titleZh, undefined, locale),
    desc: zhOrEn(e.description, e.descriptionEn, locale),
    questionList:
      locale === "en" && e.questionsEn && e.questionsEn.length
        ? e.questionsEn
        : e.questions,
  };
}

export function localizedSection(s: CourseSection, locale: Locale): CourseSection {
  const quiz: QuizQuestion[] | undefined =
    locale === "en" && s.quizEn && s.quizEn.length ? s.quizEn : s.quiz;
  const items =
    locale === "en" && s.itemsEn && s.itemsEn.length ? s.itemsEn : s.items;
  return {
    ...s,
    markdown: zhOrEn(s.markdown ?? "", s.markdownEn, locale),
    items,
    quiz,
  };
}

/** Section titles in content are "English · 中文"; fall back to the teaching
 *  structure label for the section kind. */
export function localizedSectionTitle(
  s: CourseSection,
  locale: Locale,
  kindLabels: Record<CourseSection["kind"], string>
): string {
  const explicit = pickTitle(s.title, undefined, s.titleEn, locale);
  if (locale === "en") {
    if (s.titleEn) return s.titleEn;
    const head = s.title.split(SPLIT)[0].trim();
    // A single Chinese word means there is no English half authored.
    return /[一-鿿]/.test(head) ? kindLabels[s.kind] : head;
  }
  if (s.titleEn) {
    const tail = s.title.split(SPLIT);
    const zhHalf = tail[tail.length - 1].trim();
    return /[一-鿿]/.test(zhHalf) ? zhHalf : s.title;
  }
  return explicit;
}
