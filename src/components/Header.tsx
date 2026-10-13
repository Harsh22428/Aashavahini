"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { mainNav } from "@/content/site";
import { buttonClass, cx } from "./ui";

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center" aria-label="Aashavahini Foundation — Home">
      <Image src="/brand/logo-lockup.png" alt="" width={966} height={752} className="h-16 w-auto" priority />
    </Link>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-1 xl:flex">
            {mainNav.slice(1).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cx(
                  "whitespace-nowrap rounded-full px-3 py-2 text-[0.92rem] font-medium transition-colors",
                  isActive(item.href) ? "text-sun-600" : "text-navy-900 hover:text-sun-600",
                )}
                aria-current={isActive(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/donate" className={buttonClass("primary", "px-5 py-2.5 text-sm max-sm:hidden")}>
              DONATE NOW
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="rounded-full p-2 text-navy-900 hover:bg-brand-50 xl:hidden"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
            >
              {open ? <X className="size-6" /> : <Menu className="size-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Rendered outside <header>: its backdrop-blur would trap a fixed child inside the header box */}
      {open && (
        <div className="fixed inset-x-0 top-18 bottom-0 z-50 overflow-y-auto overscroll-contain bg-white xl:hidden">
          <nav aria-label="Mobile" className="mx-auto flex max-w-xl flex-col gap-1 px-4 py-6">
            {mainNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cx(
                  "rounded-2xl px-4 py-3.5 font-display text-lg font-medium",
                  isActive(item.href) ? "bg-sun-50 text-sun-600" : "text-navy-900 hover:bg-surface",
                )}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/donate" onClick={() => setOpen(false)} className={buttonClass("primary", "mt-4")}>
              DONATE NOW
            </Link>
          </nav>
        </div>
      )}
    </>
  );
}
