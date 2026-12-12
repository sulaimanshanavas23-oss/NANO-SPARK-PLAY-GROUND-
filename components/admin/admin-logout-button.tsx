"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { cn } from "@/src/lib/utils";

export function AdminLogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      /* The cookie is cleared server-side; redirect regardless. */
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      disabled={busy}
      className={cn(
        "flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-4 py-3 text-[11px] font-semibold text-white/80 transition-colors hover:bg-white/10 disabled:opacity-60",
        className,
      )}
    >
      {busy ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4 text-spark-yellow" />
      )}
      Sign out
    </button>
  );
}
