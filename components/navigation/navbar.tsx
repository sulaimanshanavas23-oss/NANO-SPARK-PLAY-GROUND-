"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/shared/logo";
import { SearchDialog } from "@/components/navigation/search-dialog";
import { LabGlyph } from "@/components/shared/icons";
import { labs } from "@/src/lib/labs";
import { navigation } from "@/src/lib/site";
import { cn } from "@/src/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchExpanded, setSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const inlineSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchExpanded(false);
        setSearchQuery("");
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setMobileOpen(false);
        setSearchExpanded(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSearchExpanded(false);
    setSearchQuery("");
  }, [pathname]);

  function expandSearch() {
    setSearchExpanded(true);
    window.setTimeout(() => inlineSearchRef.current?.focus(), 40);
  }

  function submitInlineSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearchOpen(true);
  }

  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-[100] w-full border-b border-ink/[0.06] bg-white/95 backdrop-blur-xl transition-shadow duration-300",
          scrolled && "shadow-nav",
        )}
      >
        <div className="container-wide flex h-[68px] items-center gap-2 sm:h-[76px] sm:gap-4">
          <Logo size="sm" className="shrink-0" />

          <nav
            aria-label="Primary"
            className="no-scrollbar hidden min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex"
          >
            {navigation.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative whitespace-nowrap rounded-lg px-2.5 py-2.5 text-[13.5px] font-bold transition-colors duration-200 xl:px-3 xl:text-[14.5px]",
                    active ? "text-ink" : "text-ink/85 hover:text-ink",
                  )}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute inset-x-2 -bottom-[3px] h-[2px] origin-left rounded-full bg-spark-yellow transition-transform duration-300",
                      active
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100",
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            {searchExpanded ? (
              <form
                onSubmit={submitInlineSearch}
                className="ui-search-expand flex h-9 items-center gap-1.5 rounded-full border border-ink/10 bg-warm/70 pl-3 pr-1"
                role="search"
              >
                <Search className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden />
                <input
                  ref={inlineSearchRef}
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      event.preventDefault();
                      setSearchExpanded(false);
                      setSearchQuery("");
                    }
                    if (event.key === "Enter") {
                      event.preventDefault();
                      setSearchOpen(true);
                    }
                  }}
                  placeholder="Search labs, tools…"
                  aria-label="Search Nano Playground"
                  className="h-7 w-[112px] border-0 bg-transparent text-[12px] outline-none placeholder:text-ink-muted/60 sm:w-[168px]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchExpanded(false);
                    setSearchQuery("");
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink"
                  aria-label="Collapse search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            ) : (
              <button
                onClick={expandSearch}
                className="flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/[0.04] hover:text-ink"
                aria-label="Search Nano Playground (Command K)"
                title="Search (Ctrl/⌘ K)"
              >
                <Search className="h-4 w-4" />
              </button>
            )}

            <button
              onClick={() => setMobileOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/[0.04] lg:hidden"
              aria-label="Open navigation menu"
              aria-expanded={mobileOpen}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <SearchDialog
        open={searchOpen}
        initialQuery={searchQuery}
        onClose={() => setSearchOpen(false)}
      />

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.button
              className="fixed inset-0 z-[110] bg-ink/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="fixed inset-y-0 right-0 z-[120] flex w-[min(88vw,390px)] flex-col bg-white shadow-2xl"
              aria-label="Mobile navigation"
            >
              <div className="flex items-center justify-between border-b border-ink/[0.07] px-5 py-4">
                <Logo size="xs" />
                <button
                  onClick={() => setMobileOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-ink/[0.04] hover:text-ink"
                  aria-label="Close navigation"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-5">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted/70">
                  Explore
                </p>
                <nav className="grid gap-1">
                  {navigation.map((item, index) => (
                    <motion.div
                      key={item.href}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 + index * 0.03 }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-3 py-3 font-display text-[17px] font-semibold transition-colors",
                          isActive(item.href)
                            ? "bg-spark-yellow/15 text-ink"
                            : "text-ink-muted hover:bg-warm hover:text-ink",
                        )}
                      >
                        {item.label}
                        <ArrowRight className="h-4 w-4 opacity-40" />
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <p className="mb-3 mt-7 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted/70">
                  Quick labs
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {labs.slice(0, 4).map((lab) => (
                    <Link
                      key={lab.id}
                      href={`/playground?lab=${lab.id}&embed=1`}
                      onClick={() => setMobileOpen(false)}
                      className="flex flex-col gap-2 rounded-2xl border border-ink/[0.07] p-3 text-left transition-colors hover:border-spark-dark/40 hover:bg-warm/60"
                    >
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-ink text-spark-yellow">
                        <LabGlyph icon={lab.icon} className="h-4 w-4" />
                      </span>
                      <span className="text-xs font-semibold leading-tight">
                        {lab.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

