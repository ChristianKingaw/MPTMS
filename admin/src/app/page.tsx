"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const user = localStorage.getItem("admin_user");
    try {
      if (token && user && JSON.parse(user).role === "admin") {
        router.push("/dashboard/");
        return;
      }
    } catch { /* fall through */ }
    router.push("/login/");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="animate-pulse text-gray-400 text-lg">Loading...</div>
    </div>
  );
}