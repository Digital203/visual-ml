export type Difficulty = "beginner" | "intermediate" | "advanced";

export interface Module {
  id: string;
  order: number;
  title: string;
  titleZh: string;
  description: string;
  descriptionEn?: string;
  color: string;
}

export interface KnowledgeNode {
  id: string;
  moduleId: string;
  title: string;
  titleZh: string;
  summary: string;
  summaryEn?: string;
  /** slug of a course that covers this node, if any */
  courseSlug?: string;
  /** ids of nodes that should be understood first */
  prerequisites?: string[];
  /** stable vs frontier knowledge layer */
  layer: "stable" | "frontier";
}

export interface LearnBlock {
  id: string;
  title: string;
  /** markdown (with $...$ / $$...$$ math) */
  body: string;
  callout?: "note" | "tip" | "warning" | "definition";
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseSection {
  id: string;
  kind:
    | "objectives"
    | "motivation"
    | "intuition"
    | "concepts"
    | "math"
    | "visual"
    | "experiment"
    | "code"
    | "applications"
    | "check"
    | "summary"
    | "related";
  /** section title; for visual/experiment can be overridden by component */
  title: string;
  /** English section title (falls back to the English part of `title`) */
  titleEn?: string;
  /** markdown body (supports LaTeX via $...$ and $$...$$) */
  markdown?: string;
  markdownEn?: string;
  /** structured blocks for sections like concepts/objectives */
  items?: string[];
  itemsEn?: string[];
  /** experiment / visualization component id */
  widget?: string;
  /** quiz questions for "check" sections */
  quiz?: QuizQuestion[];
  quizEn?: QuizQuestion[];
  /** related course slugs for "related" sections */
  relatedCourses?: string[];
  /** related knowledge node ids for "related" sections */
  relatedNodes?: string[];
}

export interface Course {
  slug: string;
  moduleId: string;
  order: number;
  title: string;
  titleZh: string;
  tagline: string;
  taglineEn?: string;
  description: string;
  descriptionEn?: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  /** knowledge node ids covered by this course */
  nodeIds: string[];
  /** course slugs recommended before this one */
  prerequisites: string[];
  /** widget ids used by this course */
  widgets: string[];
  accent: string;
  sections: CourseSection[];
  /** short label for the course icon/glyph */
  glyph: string;
}

export type TutorMode =
  | "intuitive"
  | "mathematical"
  | "visual"
  | "code"
  | "example"
  | "test";

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: TutorMode;
  createdAt: number;
}

export interface TutorContext {
  courseSlug?: string;
  courseTitle?: string;
  chapterId?: string;
  chapterTitle?: string;
  concept?: string;
  visualDescription?: string;
}

export interface Conversation {
  id: string;
  title: string;
  context: TutorContext;
  messages: TutorMessage[];
  updatedAt: number;
}

export interface ExperimentMeta {
  id: string;
  title: string;
  titleZh: string;
  description: string;
  descriptionEn?: string;
  courseSlug?: string;
  tags: string[];
  questions: string[];
  questionsEn?: string[];
}
