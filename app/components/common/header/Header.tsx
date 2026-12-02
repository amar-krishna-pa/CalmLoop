"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GoSun, GoMoon } from "react-icons/go";
import ProfileDropdown from "./ProfileDropdown";
import NavItem from "./NavItem";
import PrivacyScreen from "./PrivacyScreen";

type HeaderProps = {
  userName?: string | null;
  privacyScreenVisible?: boolean;
};

const NAV_ITEMS = [
  { label: "Today", href: "/today" },
  { label: "Practice", href: "/practice" },
  { label: "Reflect", href: "/reflect" },
  { label: "Support", href: "/support" },
  { label: "Learn", href: "/learn" },
];

export default function Header({
  userName,
  privacyScreenVisible = false,
}: HeaderProps) {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  return (
    <header className="sticky top-0 z-50 w-full px-4 sm:px-6 h-14 flex items-center justify-between bg-surface/80 backdrop-blur-md border-b border-subtle">
      <div className="flex items-center h-full">
        <Link
          href="/today"
          className="text-brand font-semibold tracking-tight text-accent mr-4 px-1"
        >
          CalmLoop
        </Link>

        {userName && (
          <nav
            aria-label="Main navigation"
            className="hidden sm:flex items-center h-full"
          >
            <span
              className="w-0.5 h-4 bg-black/15 dark:bg-white/20 mr-1"
              aria-hidden="true"
            />
            {NAV_ITEMS.map((item) => (
              <NavItem
                key={item.href}
                label={item.label}
                href={item.href}
                isActive={pathname === item.href}
              />
            ))}
          </nav>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {userName && (
          <PrivacyScreen initiallyVisible={privacyScreenVisible} />
        )}

        {mounted && (
          <button
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="icon-btn cursor-pointer"
          >
            {resolvedTheme === "dark" ? <GoSun size={15} /> : <GoMoon size={15} />}
          </button>
        )}

        {userName ? (
          <ProfileDropdown userName={userName} />
        ) : (
          <Link href="/login" className="btn-accent">
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
