"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/store";
import { Bookmark, Menu, X } from "lucide-react";

export function Header() {
  const profile = useStore((state) => state.profile);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/search", label: "Tender History" },
    { href: "/saved", label: "Saved", icon: <Bookmark size={15} /> },
  ];

  const isActive = (href: string) => pathname === href;

  return (
    <header className="w-full border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex flex-col leading-tight">
          <span className="text-base font-semibold tracking-tight text-neutral-900 dark:text-neutral-100">
            OloTender
          </span>
          <span className="text-xs text-neutral-500 hidden sm:block">
            Government tender matching
          </span>
        </div>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors
                ${
                  isActive(link.href)
                    ? "text-neutral-900 dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 font-medium border-b-2 border-neutral-900 dark:border-neutral-100 rounded-b-none"
                    : "text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
            >
              {link.icon && link.icon}
              {link.label}
            </Link>
          ))}

          <Link
            href="/?edit=1"
            className="ml-2 px-3 py-1.5 rounded-md text-sm font-medium bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 hover:bg-neutral-700 dark:hover:bg-neutral-300 transition-colors"
          >
            Edit profile
          </Link>
        </nav>

        {/* Hamburger */}
        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-md text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          aria-label="Toggle menu"
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 px-4 py-3 flex flex-col gap-1">
          {profile.saved && (
            <span className="text-xs px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500 self-start mb-1">
              {profile.trade || "Profile"}
              {profile.location ? ` · ${profile.location}` : ""}
            </span>
          )}

          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors
                ${
                  isActive(link.href)
                    ? "text-neutral-900 dark:text-neutral-100 bg-neutral-100 dark:bg-neutral-800 font-medium"
                    : "text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
                }`}
            >
              {link.icon && link.icon}
              {link.label}
            </Link>
          ))}

          <Link
            href="/?edit=1"
            onClick={() => setOpen(false)}
            className="mt-1 px-3 py-2 rounded-md text-sm font-medium bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 text-center hover:bg-neutral-700 transition-colors"
          >
            Edit profile
          </Link>
        </div>
      )}
    </header>
  );
}
