// app/(management)/admin/layout.tsx
import type React from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // <- ensure correct path
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminTopbar } from "@/components/admin/topbar";
import { AuthProvider } from "@/components/admin/auth-provider"; // optional but handy

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // If you also have middleware guarding /admin/*, this is a safe fallback.
  if (!session || (session.user as any)?.role !== "admin") {
    redirect("/login");
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <AdminSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Pass the server session down so client components avoid an extra fetch */}
        <AuthProvider session={session}>
          <AdminTopbar user={session.user as any} />
          <main className="flex-1 overflow-y-auto p-6">{children}</main>
        </AuthProvider>
      </div>
    </div>
  );
}
