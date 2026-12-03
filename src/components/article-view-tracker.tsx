"use client";

import { useEffect } from "react";

export function ArticleViewTracker({ articleId }: { articleId: string }) {
  useEffect(() => {
    const key = `theinfomix-view:${articleId}:${new Date().toISOString().slice(0, 10)}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
    void fetch(`/api/articles/${articleId}/view`, { method: "POST", body: "{}", keepalive: true });
    const started = Date.now(); const report = () => { const readingSeconds = Math.round((Date.now() - started) / 1000); if (readingSeconds >= 5) void fetch(`/api/articles/${articleId}/view`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ readingSeconds }), keepalive: true }); };
    window.addEventListener("pagehide", report); return () => { window.removeEventListener("pagehide", report); report(); };
  }, [articleId]);
  return null;
}
