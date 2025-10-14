// app/(management)/admin/layout.tsx
import type React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminTopbar } from "@/components/admin/topbar";
import { AuthProvider } from "@/components/admin/auth-provider";
import { Analytics } from "@vercel/analytics/react"; // ✅ Vercel Analytics
import { PageViewTracker } from "@/components/analytics/pageview-tracker";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any)?.role !== "admin") {
    redirect("/login");
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <AuthProvider session={session}>
          <AdminTopbar user={session.user as any} />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>

          {/* Track page views for the admin area only */}
          <Analytics />
          <PageViewTracker />
        </AuthProvider>
      </div>
    </div>
  );
}
