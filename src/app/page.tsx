import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BookOpen,
  FlaskConical,
  MessageSquareText,
  Sparkles,
  Network,
  Layers,
  TrendingUp,
} from "lucide-react";
import { COURSES, EXPERIMENTS } from "@/content";
import { MODULES } from "@/lib/knowledge";

export const metadata: Metadata = {
  title: "图解ML · Visual ML — Learn Machine Learning by Seeing, Exploring and Asking",
};

const LEARNING_PATH = [
  { slug: "linear-regression", note: "从拟合与梯度下降开始" },
  { slug: "logistic-regression", note: "把线性模型变成概率分类器" },
  { slug: "neural-network", note: "用非线性堆叠拟合复杂边界" },
  { slug: "backpropagation", note: "理解网络如何学习" },
  { slug: "transformer", note: "进入现代 AI 的核心机制" },
];

export default function HomePage() {
  const featuredExperiments = EXPERIMENTS.slice(0, 3);
  const pathCourses = LEARNING_PATH.map((p) => ({
    ...p,
    course: COURSES.find((c) => c.slug === p.slug)!,
  }));

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div>
              <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground-muted">
                <Sparkles size={12} className="text-accent" />
                交互式可视化 · AI 伴随辅导
              </div>
              <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-[44px] sm:leading-[1.15]">
                Learn Machine Learning
                <br />
                by <span className="text-accent">Seeing</span>,{" "}
                <span className="text-accent">Exploring</span>
                <br />
                and <span className="text-accent">Asking</span>.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-foreground-muted">
                图解ML 是一个以交互式可视化为核心、由 AI Agent 提供伴随式辅导的机器学习学习平台。
                在这里，你不只是阅读公式——你拖动参数、观察真实计算结果驱动的图形，随时向理解你当前进度的 AI Tutor 提问。
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/courses/linear-regression"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  从 Linear Regression 开始 <ArrowRight size={15} />
                </Link>
                <Link
                  href="/lab"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-foreground transition-colors hover:border-border-strong"
                >
                  <FlaskConical size={15} /> 打开交互实验室
                </Link>
              </div>
            </div>

            {/* Hero visual: mini gradient descent illustration */}
            <div className="relative">
              <HeroGraphic />
            </div>
          </div>
        </div>
      </section>

      {/* Three pillars */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-6 sm:grid-cols-3">
          <Pillar
            icon={<BookOpen size={18} />}
            title="Structured Learning"
            titleZh="系统化课程"
            desc="八门核心课程覆盖经典机器学习到 Transformer，每门都按「动机—直觉—数学—图解—代码—测试」组织。"
          />
          <Pillar
            icon={<FlaskConical size={18} />}
            title="Interactive Visualization"
            titleZh="真实计算驱动的可视化"
            desc="梯度下降、神经网络、注意力机制等实验全部在浏览器中用真实数值计算运行，改参数，图形立即变化。"
          />
          <Pillar
            icon={<MessageSquareText size={18} />}
            title="AI Tutor"
            titleZh="伴随式 AI 辅导"
            desc="AI Tutor 知道你在读哪门课、哪一章、在看哪张图；支持直觉、数学、图解、代码等多种讲解模式。"
          />
        </div>
      </section>

      {/* Featured experiments */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">热门交互实验</h2>
              <p className="mt-1 text-sm text-foreground-muted">
                不读完整课程也能直接上手：每个实验都可以独立打开，调整参数、观察真实计算。
              </p>
            </div>
            <Link
              href="/lab"
              className="hidden items-center gap-1 text-sm text-accent hover:underline sm:inline-flex"
            >
              全部实验 <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {featuredExperiments.map((exp) => (
              <Link
                key={exp.id}
                href={`/lab?exp=${exp.id}`}
                className="group rounded-xl border border-border bg-background p-5 transition-all hover:border-accent/40 hover:shadow-sm"
              >
                <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  {exp.id === "gradient-descent" ? (
                    <TrendingUp size={16} />
                  ) : exp.id === "nn-playground" ? (
                    <Network size={16} />
                  ) : (
                    <Layers size={16} />
                  )}
                </div>
                <div className="text-xs text-foreground-faint">{exp.titleZh}</div>
                <h3 className="mt-0.5 text-[15px] font-semibold group-hover:text-accent">
                  {exp.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-foreground-muted">
                  {exp.description}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent">
                  打开实验 <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Learning path */}
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold tracking-tight">推荐学习路径</h2>
          <p className="mt-1 text-sm text-foreground-muted">
            按先修关系编排的五个步骤，带你从线性回归走向 Transformer。
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-5">
          {pathCourses.map(({ course, note }, i) => (
            <Link
              key={course.slug}
              href={`/courses/${course.slug}`}
              className="group relative rounded-xl border border-border bg-surface p-4 transition-all hover:border-accent/40"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                  {i + 1}
                </span>
                <span className="text-base text-foreground-faint">{course.glyph}</span>
              </div>
              <div className="text-sm font-semibold leading-tight group-hover:text-accent">
                {course.title}
              </div>
              <div className="mt-0.5 text-[11px] text-foreground-faint">{course.titleZh}</div>
              <p className="mt-2 text-[11px] leading-relaxed text-foreground-muted">{note}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Knowledge map preview */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">知识体系总览</h2>
              <p className="mt-1 text-sm text-foreground-muted">
                六大模块、完整的先修关系——从数学基础到前沿研究。
              </p>
            </div>
            <Link
              href="/knowledge"
              className="hidden items-center gap-1 text-sm text-accent hover:underline sm:inline-flex"
            >
              查看知识地图 <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => (
              <Link
                key={m.id}
                href={`/knowledge#${m.id}`}
                className="group rounded-xl border border-border bg-background p-4 transition-all hover:border-accent/40"
              >
                <div className="mb-1.5 flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: m.color }}
                  />
                  <span className="text-[11px] font-medium text-foreground-faint">
                    Module {String(m.order).padStart(2, "0")}
                  </span>
                </div>
                <div className="text-sm font-semibold group-hover:text-accent">
                  {m.titleZh}
                </div>
                <div className="text-[11px] text-foreground-faint">{m.title}</div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-foreground-muted">
                  {m.description}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Pillar({
  icon,
  title,
  titleZh,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  titleZh: string;
  desc: string;
}) {
  return (
    <div>
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold">{title}</h3>
      <div className="text-xs font-medium text-foreground-faint">{titleZh}</div>
      <p className="mt-2 text-sm leading-relaxed text-foreground-muted">{desc}</p>
    </div>
  );
}

function HeroGraphic() {
  // Static SVG illustration of a gradient descent trajectory on a contour bowl,
  // drawn with real computed points from f(w1,w2)=0.5w1^2+2w2^2, lr=0.1
  const steps: [number, number][] = [];
  let w1 = -4;
  let w2 = 4;
  for (let i = 0; i <= 12; i++) {
    steps.push([w1, w2]);
    w1 -= 0.1 * w1;
    w2 -= 0.1 * 4 * w2;
  }
  const toPx = (a: number, b: number): [number, number] => [
    250 + (a / 5) * 210,
    180 - (b / 5) * 150,
  ];
  const line = steps.map(([a, b]) => toPx(a, b).join(",")).join(" ");

  return (
    <div className="rounded-2xl border border-border bg-background p-5">
      <svg viewBox="0 0 500 360" className="w-full" role="img" aria-label="梯度下降示意">
        <defs>
          <radialGradient id="bowl" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#e8f0fe" />
            <stop offset="55%" stopColor="#fde8d8" />
            <stop offset="100%" stopColor="#f6c7b4" />
          </radialGradient>
        </defs>
        {[1, 2, 3, 4, 5].map((r) => (
          <ellipse
            key={r}
            cx="250"
            cy="180"
            rx={r * 42}
            ry={r * 30}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="0.8"
            opacity="0.45"
          />
        ))}
        <rect x="10" y="10" width="480" height="340" rx="14" fill="url(#bowl)" opacity="0.35" />
        <polyline points={line} fill="none" stroke="#2b46c8" strokeWidth="2.5" strokeLinejoin="round" />
        {steps.map(([a, b], i) => {
          const [x, y] = toPx(a, b);
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i === 0 ? 6 : i === steps.length - 1 ? 6 : 3.2}
              fill={i === steps.length - 1 ? "#e0662a" : i === 0 ? "#0f172a" : "#ffffff"}
              stroke={i === steps.length - 1 ? "#fff" : "#0f172a"}
              strokeWidth="1.5"
            />
          );
        })}
        <text x="36" y="42" fontSize="11" fill="#52525b">f(w₁,w₂) = ½w₁² + 2w₂²</text>
        <text x="36" y="58" fontSize="10" fill="#71717a">真实梯度下降轨迹 · η = 0.1</text>
        <text x={steps.length > 0 ? toPx(steps[0][0], steps[0][1])[0] + 10 : 0} y={steps.length > 0 ? toPx(steps[0][0], steps[0][1])[1] + 20 : 0} fontSize="10" fill="#0f172a">起点</text>
        <text x={toPx(steps[steps.length - 1][0], steps[steps.length - 1][1])[0] + 12} y={toPx(steps[steps.length - 1][0], steps[steps.length - 1][1])[1] + 4} fontSize="10" fill="#e0662a">收敛到最小值</text>
      </svg>
    </div>
  );
}
