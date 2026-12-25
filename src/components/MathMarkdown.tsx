import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { PrismLight as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import javascript from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import typescript from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import sql from "react-syntax-highlighter/dist/esm/languages/prism/sql";
import yaml from "react-syntax-highlighter/dist/esm/languages/prism/yaml";
import markup from "react-syntax-highlighter/dist/esm/languages/prism/markup";

// Only the languages actually used by courses and likely tutor answers are
// registered; everything else falls back to a plain <pre> block instead of
// pulling the full Prism bundle into the client.
SyntaxHighlighter.registerLanguage("python", python);
SyntaxHighlighter.registerLanguage("javascript", javascript);
SyntaxHighlighter.registerLanguage("typescript", typescript);
SyntaxHighlighter.registerLanguage("jsx", jsx);
SyntaxHighlighter.registerLanguage("tsx", tsx);
SyntaxHighlighter.registerLanguage("bash", bash);
SyntaxHighlighter.registerLanguage("json", json);
SyntaxHighlighter.registerLanguage("sql", sql);
SyntaxHighlighter.registerLanguage("yaml", yaml);
SyntaxHighlighter.registerLanguage("markup", markup);

const LANGUAGE_ALIASES: Record<string, string> = {
  py: "python",
  python3: "python",
  js: "javascript",
  mjs: "javascript",
  ts: "typescript",
  sh: "bash",
  shell: "bash",
  zsh: "bash",
  yml: "yaml",
  html: "markup",
  xml: "markup",
  svg: "markup",
};

const PLAIN_LANGUAGES = new Set(["text", "txt", "ascii", "plain", "plaintext", "output", "log"]);

const HIGHLIGHTED = new Set([
  "python",
  "javascript",
  "typescript",
  "jsx",
  "tsx",
  "bash",
  "json",
  "sql",
  "yaml",
  "markup",
]);

function plainBlock(code: string, lang?: string) {
  return (
    <pre className="my-4 overflow-x-auto rounded-lg border border-border bg-surface-subtle p-4 font-mono text-[13px] leading-relaxed text-foreground">
      {lang && (
        <span className="mb-2 block select-none text-[10px] font-sans uppercase tracking-wide text-foreground-faint">
          {lang}
        </span>
      )}
      {code}
    </pre>
  );
}

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const match = /language-(\w+)/.exec(className || "");
  const rawLang = match?.[1]?.toLowerCase();
  const lang = rawLang ? (LANGUAGE_ALIASES[rawLang] ?? rawLang) : undefined;
  const code = String(children ?? "").replace(/\n$/, "");

  if (!lang || PLAIN_LANGUAGES.has(lang) || lang === "ascii") {
    return plainBlock(code, lang && !PLAIN_LANGUAGES.has(lang) ? lang : undefined);
  }

  if (!HIGHLIGHTED.has(lang)) {
    return plainBlock(code, lang);
  }

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-border">
      <SyntaxHighlighter
        language={lang}
        style={oneDark}
        customStyle={{
          margin: 0,
          padding: "0.95rem 1.1rem",
          fontSize: "0.82rem",
          lineHeight: 1.65,
          background: "#16181f",
        }}
        showLineNumbers={false}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}

export function MathMarkdown({ children }: { children: string }) {
  return (
    <div className="prose-vml">
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[[rehypeKatex, { throwOnError: false, strict: false }]]}
        components={{
          code({ className, children, ...props }) {
            const raw = String(children ?? "");
            const isBlock = /language-/.test(className || "") || raw.includes("\n");
            if (isBlock) {
              return <CodeBlock className={className}>{children}</CodeBlock>;
            }
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
          pre({ children }) {
            return <>{children}</>;
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
