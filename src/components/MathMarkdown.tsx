import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

function CodeBlock({
  className,
  children,
}: {
  className?: string;
  children?: React.ReactNode;
}) {
  const match = /language-(\w+)/.exec(className || "");
  const lang = match?.[1];
  const code = String(children ?? "").replace(/\n$/, "");

  if (lang === "text" || lang === "ascii") {
    return (
      <pre className="my-4 overflow-x-auto rounded-lg border border-border bg-surface-subtle p-4 font-mono text-[13px] leading-relaxed text-foreground">
        {code}
      </pre>
    );
  }

  if (!lang) {
    return <code className={className}>{children}</code>;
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
            const isBlock = /language-/.test(className || "");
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
