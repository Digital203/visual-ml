"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  Layers,
  Lock,
  Sigma,
  Sparkles,
  Telescope,
  type LucideIcon,
} from "lucide-react";
import { MODULES, KNOWLEDGE_NODES, getNodesByModule } from "@/lib/knowledge";
import { getCourse } from "@/content";
import { useLocale } from "@/lib/i18n/provider";
import { localizedCourse, localizedModule, localizedNode } from "@/lib/i18n/select";
import { Reveal } from "@/components/ui/Reveal";
import type { Module } from "@/lib/types";

const MAP_W = 1000;
const MAP_H = 420;

const MODULE_ICONS: Record<string, LucideIcon> = {
  math: Sigma,
  classical: BarChart3,
  "dl-fundamentals": Brain,
  "dl-architectures": Layers,
  "modern-ai": Sparkles,
  frontier: Telescope,
};

/** Node centre for each module (indexed by order - 1), laid out on a rising wave. */
const NODE_POS: [number, number][] = [
  [96, 306],
  [268, 258],
  [432, 296],
  [600, 224],
  [762, 166],
  [902, 98],
];

/** Catmull-Rom spline through the points, emitted as cubic Béziers. */
function smoothPath(points: [number, number][]): string {
  if (points.length < 2) return "";
  const d: string[] = [`M ${points[0][0]} ${points[0][1]}`];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d.push(
      `C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2[0]} ${p2[1]}`
    );
  }
  return d.join(" ");
}

/** Deterministic pseudo-random star field so SSR and client agree. */
const STARS = (() => {
  let a = 1337;
  const rand = () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
  return Array.from({ length: 46 }, () => ({
    x: Math.round(rand() * MAP_W),
    y: Math.round(rand() * MAP_H),
    r: 0.6 + rand() * 1.1,
    o: 0.18 + rand() * 0.35,
  }));
})();

const RING_R = 42;
const RING_C = 2 * Math.PI * RING_R;

export function KnowledgeContent() {
  const { locale, t } = useLocale();
  const nodeById = new Map(KNOWLEDGE_NODES.map((n) => [n.id, n]));
  const covered = KNOWLEDGE_NODES.filter((n) => n.courseSlug).length;

  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string | null>(null);
  const [motionOk, setMotionOk] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    // read the initial preference on the next frame (not synchronously in the effect body)
    const raf = requestAnimationFrame(() => setMotionOk(!mq.matches));
    const onChange = (e: MediaQueryListEvent) => setMotionOk(!e.matches);
    mq.addEventListener("change", onChange);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  useEffect(() => {
    if (!pinnedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPinnedId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pinnedId]);

  const activeId = hoveredId ?? pinnedId;
  const activeModule: Module | null = useMemo(() => {
    if (activeId) {
      const found = MODULES.find((m) => m.id === activeId);
      if (found) return found;
    }
    return null;
  }, [activeId]);

  const pathD = useMemo(
    () => smoothPath(MODULES.slice(0, NODE_POS.length).map((m, i) => NODE_POS[i])),
    []
  );

  const accent = "#1a73e8";

  const togglePin = (id: string) => {
    setPinnedId((cur) => (cur === id ? null : id));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <Reveal>
        <div className="mb-8 max-w-3xl">
          <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {t.knowledge.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-foreground-muted">
            {t.knowledge.lead}
          </p>
          <p className="mt-2 text-sm font-medium text-accent">
            {covered === KNOWLEDGE_NODES.length
              ? t.knowledge.allCovered(KNOWLEDGE_NODES.length)
              : t.home.nodesCovered(covered, KNOWLEDGE_NODES.length)}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-foreground-muted">
            {covered < KNOWLEDGE_NODES.length && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen size={13} className="text-accent" /> {t.knowledge.legendCovered}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={13} className="text-foreground-faint" />{" "}
                  {t.knowledge.legendPlanned}
                </span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Lock size={13} className="text-warning" /> {t.knowledge.legendFrontier}
            </span>
            <span className="ml-auto hidden text-foreground-faint sm:inline">
              {t.knowledge.hint}
            </span>
          </div>
        </div>
      </Reveal>

      {/* ---------- Constellation map (md and up) ---------- */}
      <Reveal>
        <div
          role="group"
          aria-label={t.knowledge.mapAria}
          className="vml-card vml-grid-bg relative hidden overflow-hidden md:block"
          style={{ aspectRatio: `${MAP_W} / ${MAP_H}` }}
        >
          <svg
            viewBox={`0 0 ${MAP_W} ${MAP_H}`}
            className="absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="vml-kmap-path" x1="0" y1="1" x2="1" y2="0">
                {MODULES.map((m, i) => (
                  <stop
                    key={m.id}
                    offset={`${(i / Math.max(MODULES.length - 1, 1)) * 100}%`}
                    stopColor={m.color}
                  />
                ))}
              </linearGradient>
              <radialGradient id="vml-kmap-halo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor={accent} stopOpacity="0.16" />
                <stop offset="100%" stopColor={accent} stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* star field */}
            {STARS.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={activeId ? "#1a73e8" : "#5f6368"} opacity={s.o} />
            ))}

            {/* connecting curve: glow underlay + gradient line */}
            <path d={pathD} fill="none" stroke="#1a73e8" strokeOpacity="0.10" strokeWidth="14" strokeLinecap="round" />
            <path
              d={pathD}
              fill="none"
              stroke="url(#vml-kmap-path)"
              strokeWidth="2.6"
              strokeLinecap="round"
              pathLength={1000}
              className="vml-draw"
              style={{ ["--dash" as string]: "1000" }}
            />

            {/* travelling pulses along the learning path */}
            {motionOk &&
              [0, 3, 6].map((begin) => (
                <circle key={begin} r="3.6" fill="#fff" stroke="#1a73e8" strokeWidth="2">
                  <animateMotion dur="9s" repeatCount="indefinite" begin={`-${begin}s`} path={pathD} />
                </circle>
              ))}

            {/* progress rings + node halos */}
            {MODULES.map((m, i) => {
              const [x, y] = NODE_POS[i];
              const nodes = getNodesByModule(m.id);
              const done = nodes.filter((n) => n.courseSlug).length;
              const frac = done / Math.max(nodes.length, 1);
              const isActive = activeId === m.id;
              return (
                <g key={m.id}>
                  {isActive && <circle cx={x} cy={y} r={RING_R + 34} fill="url(#vml-kmap-halo)" />}
                  <circle
                    cx={x}
                    cy={y}
                    r={RING_R}
                    fill="none"
                    stroke="#e3e6ea"
                    strokeWidth="4"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r={RING_R}
                    fill="none"
                    stroke={m.color}
                    strokeWidth={isActive ? 5.5 : 4}
                    strokeLinecap="round"
                    strokeDasharray={`${(frac * RING_C).toFixed(1)} ${RING_C.toFixed(1)}`}
                    transform={`rotate(-90 ${x} ${y})`}
                    style={{ transition: "stroke-width 0.2s" }}
                  />
                </g>
              );
            })}
          </svg>

          {/* HTML nodes */}
          {MODULES.map((m, i) => {
            const [x, y] = NODE_POS[i];
            const loc = localizedModule(m, locale);
            const nodes = getNodesByModule(m.id);
            const done = nodes.filter((n) => n.courseSlug).length;
            const isActive = activeId === m.id;
            const isPinned = pinnedId === m.id;
            const Icon = MODULE_ICONS[m.id] ?? BookOpen;
            return (
              <div
                key={m.id}
                className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` }}
                onMouseEnter={() => setHoveredId(m.id)}
                onMouseLeave={() => setHoveredId((cur) => (cur === m.id ? null : cur))}
              >
                <button
                  type="button"
                  onClick={() => togglePin(m.id)}
                  onFocus={() => setHoveredId(m.id)}
                  onBlur={() => setHoveredId((cur) => (cur === m.id ? null : cur))}
                  aria-pressed={isPinned}
                  aria-label={`${loc.name} · ${t.knowledge.topics(nodes.length)}`}
                  className={`flex h-14 w-14 items-center justify-center rounded-full border-2 bg-surface shadow-[var(--shadow-sm)] transition-all duration-200 ${
                    isActive ? "scale-110 text-white shadow-[var(--shadow-md)]" : "hover:scale-105"
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: m.color, borderColor: m.color }
                      : { borderColor: m.color, color: m.color }
                  }
                >
                  <span className="flex flex-col items-center justify-center leading-none">
                    <Icon size={17} />
                    <span className="mt-0.5 font-mono text-[9px] font-semibold opacity-80">
                      {String(m.order).padStart(2, "0")}
                    </span>
                  </span>
                </button>
                <span
                  className={`pointer-events-none absolute left-1/2 top-[calc(100%+34px)] -translate-x-1/2 whitespace-nowrap rounded-full bg-surface/85 px-2.5 py-0.5 text-center text-xs font-medium shadow-[0_1px_4px_rgba(60,64,67,0.10)] backdrop-blur-[2px] transition-colors ${
                    isActive ? "" : "text-foreground"
                  }`}
                  style={isActive ? { color: m.color } : undefined}
                >
                  {loc.name}
                  {done < nodes.length && (
                    <span className="ml-1.5 font-mono text-[10px] font-normal text-foreground-faint">
                      {done}/{nodes.length}
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </Reveal>

      {/* ---------- Compact selector (below md) ---------- */}
      <div className="grid grid-cols-2 gap-2 md:hidden">
        {MODULES.map((m) => {
          const loc = localizedModule(m, locale);
          const nodes = getNodesByModule(m.id);
          const isActive = activeId === m.id;
          const Icon = MODULE_ICONS[m.id] ?? BookOpen;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                const wasPinned = pinnedId === m.id;
                togglePin(m.id);
                if (typeof window !== "undefined" && !wasPinned) {
                  requestAnimationFrame(() =>
                    document.getElementById("module-detail")?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    })
                  );
                }
              }}
              className={`flex items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs transition-colors ${
                isActive ? "border-transparent text-white" : "border-border bg-surface text-foreground"
              }`}
              style={isActive ? { backgroundColor: m.color } : undefined}
            >
              <Icon size={15} className="shrink-0" />
              <span className="min-w-0 flex-1 font-medium leading-tight">{loc.name}</span>
              <span className="font-mono text-[10px] opacity-75">{nodes.length}</span>
            </button>
          );
        })}
      </div>

      {/* ---------- Detail panel ---------- */}
      <div className="mt-5 min-h-[260px] scroll-mt-[72px]" id="module-detail">
        {activeModule ? (
          <ModuleDetail
            key={`${activeModule.id}-${locale}`}
            mod={activeModule}
            isPinned={pinnedId === activeModule.id}
            nodeById={nodeById}
          />
        ) : (
          <div key={`overview-${locale}`} className="vml-card vml-fade-in p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="font-display text-lg font-semibold tracking-tight">
                {t.knowledge.allModules}
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MODULES.map((m) => {
                const loc = localizedModule(m, locale);
                const nodes = getNodesByModule(m.id);
                const done = nodes.filter((n) => n.courseSlug).length;
                const Icon = MODULE_ICONS[m.id] ?? BookOpen;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => togglePin(m.id)}
                    onMouseEnter={() => setHoveredId(m.id)}
                    onMouseLeave={() => setHoveredId((cur) => (cur === m.id ? null : cur))}
                    className="vml-card vml-card-hover group flex h-full flex-col p-4 text-left"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-xl text-white"
                        style={{ backgroundColor: m.color }}
                      >
                        <Icon size={15} />
                      </span>
                      <span className="text-[11px] font-medium text-foreground-faint">
                        {t.knowledge.moduleLabel} {String(m.order).padStart(2, "0")}
                      </span>
                      {done < nodes.length && (
                        <span className="ml-auto text-[11px] text-foreground-faint">
                          {t.common.moduleProgress(done, nodes.length)}
                        </span>
                      )}
                    </div>
                    <div className="font-display text-sm font-semibold transition-colors group-hover:text-accent">
                      {loc.name}
                    </div>
                    <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-foreground-muted">
                      {loc.desc}
                    </p>
                    <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-surface-subtle">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${(done / Math.max(nodes.length, 1)) * 100}%`,
                          backgroundColor: m.color,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ModuleDetail({
  mod,
  isPinned,
  nodeById,
}: {
  mod: Module;
  isPinned: boolean;
  nodeById: Map<string, (typeof KNOWLEDGE_NODES)[number]>;
}) {
  const { locale, t } = useLocale();
  const loc = localizedModule(mod, locale);
  const nodes = getNodesByModule(mod.id);
  const done = nodes.filter((n) => n.courseSlug).length;
  const Icon = MODULE_ICONS[mod.id] ?? BookOpen;

  return (
    <div className="vml-card vml-fade-in p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start gap-3">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-[var(--shadow-sm)]"
          style={{ backgroundColor: mod.color }}
        >
          <Icon size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-medium text-foreground-faint">
            {t.knowledge.moduleLabel} {String(mod.order).padStart(2, "0")} ·{" "}
            {t.knowledge.topics(nodes.length)}
            {done < nodes.length && <> · {t.common.moduleProgress(done, nodes.length)}</>}
          </div>
          <h2 className="font-display mt-0.5 text-xl font-semibold tracking-tight">
            {loc.name}
            {locale === "zh" && (
              <span className="ml-2 text-sm font-normal text-foreground-faint">{mod.title}</span>
            )}
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-foreground-muted">{loc.desc}</p>
        </div>
        <div className="hidden items-center gap-2 sm:flex">
          <div className="h-1.5 w-28 overflow-hidden rounded-full bg-surface-subtle">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${(done / Math.max(nodes.length, 1)) * 100}%`, backgroundColor: mod.color }}
            />
          </div>
          {isPinned && (
            <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-medium text-accent">
              {t.knowledge.pinned}
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {nodes.map((n) => {
          const course = n.courseSlug ? getCourse(n.courseSlug) : undefined;
          const courseLoc = course ? localizedCourse(course, locale) : undefined;
          const nLoc = localizedNode(n, locale);
          const prereqs = (n.prerequisites ?? [])
            .map((id) => nodeById.get(id))
            .filter(Boolean);
          const inner = (
            <div
              className={`flex h-full flex-col rounded-2xl border p-3.5 transition-all ${
                course
                  ? "vml-card-hover border-accent/35 bg-surface hover:border-accent"
                  : "border-border bg-surface/70"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-medium leading-tight">{nLoc.name}</div>
                  {locale === "zh" && (
                    <div className="text-[11px] text-foreground-faint">{n.title}</div>
                  )}
                </div>
                {n.layer === "frontier" && (
                  <span className="shrink-0 rounded-full bg-warning-soft px-2 py-0.5 text-[9px] font-medium text-warning">
                    {t.common.frontier}
                  </span>
                )}
              </div>
              <p className="mt-1.5 flex-1 text-[11px] leading-relaxed text-foreground-muted">
                {nLoc.desc}
              </p>
              {prereqs.length > 0 && (
                <div className="mt-2 flex flex-wrap items-center gap-1 text-[10px] text-foreground-faint">
                  <span>{t.common.prerequisites}:</span>
                  {prereqs.map((p) => (
                    <span key={p!.id} className="rounded-full border border-border px-1.5 py-0.5">
                      {localizedNode(p!, locale).name}
                    </span>
                  ))}
                </div>
              )}
              {course && courseLoc && (
                <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-accent">
                  {t.knowledge.coveredIn}: {courseLoc.name}
                  <ArrowRight size={11} />
                </span>
              )}
            </div>
          );
          return course ? (
            <Link key={n.id} href={`/courses/${course.slug}`} className="block h-full">
              {inner}
            </Link>
          ) : (
            <div key={n.id} className="h-full">
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  );
}
