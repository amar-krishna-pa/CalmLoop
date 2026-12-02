"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { authClient } from "@/app/lib/auth/auth-client";
import { cn } from "@/app/lib/cn";

type ProfileDropdownProps = {
  userName: string;
};

const NAV_ITEMS = [
  { label: "Today", href: "/today" },
  { label: "Practice", href: "/practice" },
  { label: "Reflect", href: "/reflect" },
  { label: "Support", href: "/support" },
  { label: "Learn", href: "/learn" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ProfileDropdown({ userName }: ProfileDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const pathname = usePathname();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  async function handleLogout() {
    await authClient.signOut();
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-8 h-8 rounded-full flex items-center justify-center text-caption font-medium bg-primary border border-subtle text-primary cursor-pointer"
        aria-label="Account menu"
        aria-expanded={open}
      >
        {getInitials(userName)}
      </button>

      <div inert={!open}>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="origin-top-right absolute right-0 mt-2 w-48 rounded-lg border border-subtle bg-surface shadow-lg py-1 z-50"
            >
              <div className="px-3 py-2 border-b border-subtle">
                <p className="text-xs font-medium text-primary truncate">
                  {userName}
                </p>
              </div>

              <div className="sm:hidden border-b border-subtle py-1">
                {NAV_ITEMS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block px-3 py-2 text-compact transition-colors",
                      pathname === item.href
                        ? "text-accent font-medium"
                        : "text-muted hover:text-[var(--text-primary)]",
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <Link
                href="/profile"
                onClick={() => setOpen(false)}
                className="block w-full text-left px-3 py-2 text-compact text-muted hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]/60 transition-colors"
              >
                Profile
              </Link>

              <div className="border-t border-subtle mt-1 pt-1">
                <button
                  onClick={handleLogout}
                  className="cursor-pointer w-full text-left px-3 py-2 text-compact text-warning-text hover:bg-[var(--bg-surface)]/60 transition-colors"
                >
                  Log out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
