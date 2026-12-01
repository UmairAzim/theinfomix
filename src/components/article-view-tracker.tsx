"use client";

import { useEffect } from "react";

export function ArticleViewTracker({ articleId }: { articleId: string }) {
  useEffect(() => {
    const key = `theinfomix-view:${articleId}:${new Date().toISOString().slice(0, 10)}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
    void fetch(`/api/articles/${articleId}/view`, { method: "POST", keepalive: true });
  }, [articleId]);
  return null;
}
