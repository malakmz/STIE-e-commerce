// components/admin/admin-sidebar.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  FolderOpen,
  Star,
  ClipboardList,
  MessageSquare,
  Handshake,
} from "lucide-react";

interface SidebarBrand {
  title?: string;  // e.g. "STIE Dashboard"
  logoUrl?: string; // e.g. "/logo.svg"
  href?: string;   // where the brand link points to
}

type NavItem = { name: string; href: string; icon: React.ComponentType<{ className?: string }> };
type NavSection = { title: string; items: NavItem[] };

const sections: NavSection[] = [
  {
    title: "Général",
    items: [{ name: "Tableau de bord", href: "/admin", icon: LayoutDashboard }],
  },
  {
    title: "Catalogue",
    items: [
      { name: "Services", href: "/admin/services", icon: Package },
      { name: "Produits", href: "/admin/products", icon: ShoppingBag },
      { name: "Catégories", href: "/admin/categories", icon: FolderOpen },
      { name: "Partenaires", href: "/admin/partners", icon: Handshake },
    ],
  },
  {
    title: "Gestion & feedback",
    items: [
      { name: "Avis", href: "/admin/reviews", icon: Star },
      { name: "Commandes", href: "/admin/order-requests", icon: ClipboardList },
      { name: "Demandes de suivi", href: "/admin/follow-up-requests", icon: MessageSquare },
    ],
  },
];

export function AdminSidebar({
  brand = {
    title: "Tableau de bord STIE",
    logoUrl: "/logo.svg",
    href: "/admin",
  },
}: {
  brand?: SidebarBrand;
}) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    pathname === href || (href !== "/admin" && pathname.startsWith(href));

  return (
    <aside className="w-64 border-r bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      {/* Brand header */}
      <Link
        href={brand.href ?? "/admin"}
        className="flex items-center gap-3 border-b px-5 py-4"
      >
        {brand.logoUrl ? (
          <Image
            src={brand.logoUrl}
            alt={brand.title ?? "Logo"}
            width={28}
            height={28}
            className="rounded-md ring-1 ring-emerald-100"
            priority
          />
        ) : (
          <div className="grid h-7 w-7 place-items-center rounded-md bg-emerald-600 text-white">
            {(brand.title ?? "S").charAt(0).toUpperCase()}
          </div>
        )}
        <span className="truncate text-sm font-semibold text-slate-900">
          {brand.title ?? "Tableau de bord"}
        </span>
      </Link>

      {/* Nav */}
      <nav className="px-3 pb-4 pt-3">
        <div className="space-y-5">
          {sections.map((section) => (
            <div key={section.title} className="space-y-1.5">
              {/* subtle header */}
              <div className="px-3">
                <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                  {section.title}
                </p>
              </div>

              {/* items */}
              <div className="space-y-1">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-5 w-5",
                          active
                            ? "text-emerald-600"
                            : "text-slate-400 group-hover:text-slate-600"
                        )}
                      />
                      <span className="truncate">{item.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>
    </aside>
  );
}
