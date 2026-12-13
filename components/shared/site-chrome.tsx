"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/navigation/navbar";
import { Footer } from "@/components/shared/footer";
import { FloatingContact } from "@/components/shared/floating-contact";
import { GlobalTextReveal } from "@/components/shared/global-text-reveal";

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const bare = pathname?.startsWith("/admin") ?? false;

  if (bare) {
    return (
      <main id="main" className="min-h-screen">
        {children}
      </main>
    );
  }

  return (
    <>
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <FloatingContact />
      <GlobalTextReveal />
    </>
  );
}
