import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { QrPaymentsAdmin } from "@/components/admin/QrPaymentsAdmin";

export const metadata: Metadata = { title: "QR Payments" };

export default async function QrPaymentsPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <>
      <AdminHeader active="/admin/qr-payments" />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <QrPaymentsAdmin />
      </main>
    </>
  );
}
