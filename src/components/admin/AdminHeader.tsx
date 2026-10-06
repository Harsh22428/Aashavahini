"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { cx } from "../ui";

const nav = [{ label: "QR Payments", href: "/admin/qr-payments" }];

export function AdminHeader({ active }: { active: string }) {
  const router = useRouter();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Aashavahini Foundation — website">
          <Image src="/brand/logo-mark.png" alt="" width={40} height={40} className="size-10" />
          <span className="hidden font-display text-xl font-bold text-navy-800 sm:inline">Aashavahini</span>
        </Link>
        <span className="hidden rounded-full bg-navy-800 px-2.5 py-0.5 text-xs font-semibold text-white sm:inline">
          Admin
        </span>
        <nav aria-label="Admin" className="flex flex-1 gap-1">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active === n.href ? "page" : undefined}
              className={cx(
                "rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap",
                active === n.href ? "bg-brand-50 text-navy-900" : "text-muted hover:text-navy-900",
              )}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={logout}
          aria-label="Sign out"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap text-muted hover:text-navy-900"
        >
          <LogOut aria-hidden className="size-4" /> <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
