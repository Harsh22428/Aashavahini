import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { adminConfigured, isAdmin } from "@/lib/admin-auth";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { Logo } from "@/components/Header";

export const metadata: Metadata = { title: "Sign in" };

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect("/admin/qr-payments");
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm rounded-3xl border border-line bg-white p-8 shadow-card">
        <Logo />
        <h1 className="mt-8 text-2xl font-semibold">Admin sign in</h1>
        {adminConfigured() ? (
          <AdminLoginForm />
        ) : (
          <p className="mt-4 rounded-2xl bg-sun-50 p-4 text-sm text-navy-900">
            Admin access isn&apos;t set up yet. Add <code>ADMIN_PASSWORD</code> and <code>ADMIN_SESSION_SECRET</code>{" "}
            (32+ characters) to the environment, then restart.
          </p>
        )}
      </div>
    </main>
  );
}
