"use client";

/** Hero illustration: a real gradient-descent trajectory on f(w₁,w₂)=½w₁²+2w₂²,
 *  drawn with the same update rule the Gradient Descent Simulator uses. */
export function HeroGraphic({ caption }: { caption: string }) {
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
  const [sx, sy] = toPx(steps[0][0], steps[0][1]);
  const [ex, ey] = toPx(steps[steps.length - 1][0], steps[steps.length - 1][1]);

  return (
    <div className="vml-card vml-elev-1 overflow-hidden p-5">
      <svg
        viewBox="0 0 500 360"
        className="w-full"
        role="img"
        aria-label={caption}
      >
        <defs>
          <radialGradient id="vml-bowl" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="#e8f0fe" />
            <stop offset="55%" stopColor="#fde8d8" />
            <stop offset="100%" stopColor="#f6c7b4" />
          </radialGradient>
        </defs>
        <rect x="10" y="10" width="480" height="340" rx="16" fill="url(#vml-bowl)" opacity="0.35" />
        {[1, 2, 3, 4, 5].map((r) => (
          <ellipse
            key={r}
            cx="250"
            cy="180"
            rx={r * 42}
            ry={r * 30}
            fill="none"
            stroke="#5f6368"
            strokeWidth="0.8"
            opacity="0.35"
          />
        ))}
        <polyline
          points={line}
          fill="none"
          stroke="#1a73e8"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className="vml-draw"
          style={{ ["--dash" as string]: "1200" }}
        />
        {steps.map(([a, b], i) => {
          const [x, y] = toPx(a, b);
          const last = i === steps.length - 1;
          const first = i === 0;
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={first || last ? 6 : 3.2}
              fill={last ? "#e8710a" : first ? "#1f1f1f" : "#ffffff"}
              stroke={last ? "#fff" : "#1f1f1f"}
              strokeWidth="1.5"
              className="vml-pop"
              style={{ animationDelay: `${0.12 + i * 0.17}s` }}
            />
          );
        })}
        <text x="36" y="42" fontSize="11" fontFamily="monospace" fill="#5f6368">
          f(w₁,w₂) = ½w₁² + 2w₂²
        </text>
        <text x="36" y="58" fontSize="10" fill="#80868b">
          {caption} · η = 0.1
        </text>
        <text x={sx + 10} y={sy + 20} fontSize="10" fill="#1f1f1f">
          w₀
        </text>
        <text x={ex + 12} y={ey + 4} fontSize="10" fill="#e8710a">
          w*
        </text>
      </svg>
    </div>
  );
}
