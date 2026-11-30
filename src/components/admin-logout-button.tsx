"use client";
import { useRouter } from "next/navigation";
export function AdminLogoutButton() { const router = useRouter(); return <button className="absolute bottom-12 rounded px-3 py-2 text-sm text-slate-300 hover:bg-slate-800" onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); router.replace("/admin/login"); router.refresh(); }}>Sign out</button>; }
