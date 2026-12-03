"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const pathname = usePathname();

  const links = [
    { label: "Explore", href: "/shop" },
    { label: "For Businesses", href: "/register-business" },
  ];

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#102d25] text-[#f4efe5] shadow-lg">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
        <Link href="/shop" className="group flex shrink-0 items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#b87548] text-lg font-bold text-white">
            L
          </div>
          <div className="leading-tight">
            <span className="block text-xl font-bold tracking-tight">
              Local<span className="text-[#d69a6c]">Lift.</span>
            </span>
            <span className="text-[9px] uppercase tracking-[0.25em] text-[#a6b8ac]">
              Discover local
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-3 sm:gap-8">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`hidden text-sm font-medium transition-colors sm:block ${
                pathname === link.href
                  ? "text-[#d69a6c]"
                  : "text-[#d7dfd8] hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/login"
            className="rounded-lg border border-white/25 px-3 py-2 text-sm font-semibold text-white transition hover:border-[#d69a6c] hover:text-[#d69a6c] sm:px-5"
          >
            Login
          </Link>

          <Link
            href="/signup"
            className="rounded-lg bg-[#b87548] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#c88759] sm:px-5"
          >
            Sign Up
          </Link>
        </div>
      </div>
    </nav>
  );
}