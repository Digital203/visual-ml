"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Last-resort boundary: replaces the root layout, so it must render its own
 * <html>/<body>, cannot rely on globals.css and cannot use metadata exports.
 */
export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error("[visual-ml] fatal render error", error);
  }, [error]);

  return (
    <html lang="zh-CN">
      <head>
        <title>出错了 · 图解ML</title>
        <meta name="robots" content="noindex" />
      </head>
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f6f8fc",
          color: "#1f1f1f",
          fontFamily:
            'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
        }}
      >
        <main
          style={{
            maxWidth: 460,
            margin: "0 20px",
            padding: "36px 28px",
            borderRadius: 20,
            border: "1px solid #e3e8f0",
            background: "#ffffff",
            boxShadow: "0 12px 32px rgba(26, 115, 232, 0.08)",
            textAlign: "center",
          }}
        >
          <p style={{ margin: 0, fontSize: 11, letterSpacing: "0.08em", color: "#8a94a6" }}>
            VISUAL ML · ERROR
          </p>
          <h1 style={{ margin: "10px 0 0", fontSize: 22, fontWeight: 600 }}>
            页面暂时无法显示
          </h1>
          <p style={{ margin: "10px 0 0", fontSize: 13, lineHeight: 1.7, color: "#5f6b7a" }}>
            Something went wrong while rendering the app. Please retry, or reload the home page.
          </p>
          <div style={{ marginTop: 22, display: "flex", gap: 10, justifyContent: "center" }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                cursor: "pointer",
                border: "none",
                borderRadius: 999,
                padding: "9px 18px",
                fontSize: 13,
                fontWeight: 600,
                color: "#ffffff",
                background: "#1a73e8",
              }}
            >
              重试 Retry
            </button>
            <Link
              href="/"
              style={{
                borderRadius: 999,
                padding: "8px 18px",
                fontSize: 13,
                fontWeight: 500,
                color: "#1a73e8",
                border: "1px solid #d2dbe8",
                textDecoration: "none",
                background: "#ffffff",
              }}
            >
              回到首页 Home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
