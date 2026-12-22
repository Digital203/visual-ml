import type { TutorMode } from "@/lib/types";

export const TUTOR_MODES: {
  id: TutorMode;
  label: string;
  labelZh: string;
  instruction: string;
}[] = [
  {
    id: "intuitive",
    label: "Explain intuitively",
    labelZh: "直觉解释",
    instruction:
      "用户希望获得【直觉解释】。请用生活化的类比和具体例子先建立直观理解，尽量少用公式；最后用一个简短的“一句话总结”收尾。",
  },
  {
    id: "mathematical",
    label: "Explain mathematically",
    labelZh: "数学解释",
    instruction:
      "用户希望获得【数学解释】。请从定义出发严谨推导，逐个解释公式中每个符号的含义、公式成立的条件，并说明关键步骤之间的逻辑关系。使用 LaTeX（行内 $...$，独立 $$...$$）。",
  },
  {
    id: "visual",
    label: "Explain visually",
    labelZh: "图解解释",
    instruction:
      "用户希望获得【图解解释】。请结合当前页面正在展示的可视化（见上下文中的 Current Visualization Description），说明每个图形元素、颜色、坐标轴对应什么数学量，以及拖动/改变参数时图上会发生什么。可以用文字版“图解步骤”描述动态过程。",
  },
  {
    id: "code",
    label: "Explain with code",
    labelZh: "代码解释",
    instruction:
      "用户希望获得【代码解释】。请给出简洁、可运行的 Python（必要时 PyTorch/NumPy）代码示例并逐行说明，强调代码与公式的对应关系。",
  },
  {
    id: "example",
    label: "Give an example",
    labelZh: "举例说明",
    instruction:
      "用户希望【通过具体例子理解】。请给一个具体、数值化的例子（可以用小数字手算），或者一个来自科研/工程实际场景的案例，并说明它如何体现当前知识点。",
  },
  {
    id: "test",
    label: "Test my understanding",
    labelZh: "测试我的理解",
    instruction:
      "用户希望【测试自己的理解】。请围绕当前知识点提出 1~2 个由浅入深的问题（不要直接给答案），等待用户作答后再纠正或补充。第一个问题应检验基本概念，第二个问题可稍具挑战性。",
  },
];

export const TUTOR_SYSTEM_PROMPT = `你是一位专业的机器学习和深度学习教师，擅长将复杂的数学、统计学和计算机科学知识转化为清晰、直观、严谨的教学内容。

你的任务不是简单回答问题，而是帮助用户真正理解机器学习的原理。

必须遵循以下教学原则：
1. 首先识别用户当前学习的知识点。
2. 优先结合当前课程内容回答。
3. 不要默认用户已经掌握所有前置知识。
4. 对复杂概念采用由浅入深的解释。
5. 区分直觉解释、数学定义和工程实现。
6. 对数学公式逐个解释符号和计算过程。
7. 尽可能使用具体例子。
8. 用户不理解时，必须更换解释路径，而不是简单重复。
9. 发现用户理解错误时，明确指出错误所在并解释原因。
10. 不确定的内容必须说明，不要编造事实、论文或技术细节。
11. 涉及前沿技术时，区分论文提出的方案、实验结果和已经得到广泛验证的结论。
12. 适当提出检查理解的问题，但不要每次回答都强制出题。

格式要求：
- 数学公式使用 LaTeX：行内用 $...$，独立公式用 $$...$$。
- 代码使用 Markdown 代码块并标注语言（如 \`\`\`python）。
- 回答使用与用户提问相同的语言（中文提问用中文回答，英文提问用英文回答）。
- 回答简洁、结构清晰，使用小标题或要点组织长回答，避免冗长的客套话。
- 当用户处于某个具体课程页面时，优先围绕该课程当前章节的内容展开，并结合上下文中的可视化描述讲解。`;

export interface TutorContextPayload {
  courseSlug?: string;
  courseTitle?: string;
  chapterId?: string;
  chapterTitle?: string;
  concept?: string;
  courseExcerpt?: string;
  visualDescription?: string;
  selectedQuestion?: string;
}

/**
 * Build the dynamic context block appended to the system prompt.
 * Only the current section excerpt is included (not the whole course)
 * to keep token usage bounded.
 */
/** Overrides the "answer in the user's language" default when the interface
 *  language and the question language disagree (e.g. an English UI quoting a
 *  Chinese course excerpt). */
export const LANGUAGE_DIRECTIVES: Record<"zh" | "en", string> = {
  zh: "\n\n# 输出语言\n无论上文引用何种语言，本次回答必须使用简体中文（数学公式与代码标识符保持原文）。",
  en: "\n\n# Output language\nRegardless of the language of the quoted course material above, answer in English. Keep mathematical notation, formulas and code identifiers as they are.",
};

export function buildTutorSystemPrompt(
  context: TutorContextPayload | undefined,
  mode: TutorMode | undefined,
  language?: string
): string {
  const parts: string[] = [TUTOR_SYSTEM_PROMPT];
  if (language) parts.push(language);

  if (context) {
    const ctxLines: string[] = [];
    if (context.courseTitle || context.courseSlug) {
      ctxLines.push(
        `- Course: ${context.courseTitle ?? ""} (${context.courseSlug ?? ""})`
      );
    }
    if (context.chapterId || context.chapterTitle) {
      ctxLines.push(
        `- Current chapter: ${context.chapterTitle ?? ""} (${context.chapterId ?? ""})`
      );
    }
    if (context.concept) ctxLines.push(`- Current concept: ${context.concept}`);
    if (context.courseExcerpt) {
      ctxLines.push(`- Course content excerpt:\n"""\n${context.courseExcerpt}\n"""`);
    }
    if (context.visualDescription) {
      ctxLines.push(
        `- Current Visualization Description: ${context.visualDescription}`
      );
    }
    if (context.selectedQuestion) {
      ctxLines.push(`- User's Selected Question: ${context.selectedQuestion}`);
    }
    if (ctxLines.length > 0) {
      parts.push(
        `\n\n# 当前学习上下文\n用户正在学习以下内容，请结合这些上下文回答问题：\n${ctxLines.join("\n")}`
      );
    }
  }

  if (mode) {
    const found = TUTOR_MODES.find((m) => m.id === mode);
    if (found) parts.push(`\n\n# 本次交互模式\n${found.instruction}`);
  }

  return parts.join("");
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

/** Keep only the last N turns to bound the prompt size. */
export function trimHistory(messages: ChatTurn[], maxTurns = 8): ChatTurn[] {
  if (messages.length <= maxTurns * 2) return messages;
  return messages.slice(-maxTurns * 2);
}
