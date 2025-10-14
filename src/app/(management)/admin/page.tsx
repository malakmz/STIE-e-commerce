// app/admin/page.tsx
import { getDb } from "@/db";
import * as schema from "@/db/schema";
import { count, desc, eq } from "drizzle-orm";
import Link from "next/link";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Package,
  ShoppingBag,
  FolderOpen,
  Star,
  ClipboardList,
  MessageSquare,
  ArrowRight,
} from "lucide-react";

import AnalyticsSection from "@/components/analytics/analytics-section";


// tiny helper – MySQL COUNT() sometimes comes back as string/BigInt
const n = (x: any) => Number(x ?? 0);

export default async function AdminDashboard() {
  const db = await getDb();

  // ---- Stats (in parallel) ----
  const [
    servicesCnt,
    productsCnt,
    categoriesCnt,
    reviewsCnt,
    pendingOrdersCnt,
    followUpsCnt,
  ] = await Promise.all([
    db.select({ v: count() }).from(schema.services),
    db.select({ v: count() }).from(schema.products),
    db.select({ v: count() }).from(schema.categories),
    db.select({ v: count() }).from(schema.reviews),
    db
      .select({ v: count() })
      .from(schema.orderRequests)
      .where(eq(schema.orderRequests.status, "pending")),
    db.select({ v: count() }).from(schema.followUpRequests),
  ]);

  // ---- Recent orders (latest 5) ----
  const recentOrders = await db
    .select({
      ref: schema.orderRequests.orderRef,
      client: schema.orderRequests.clientName,
      status: schema.orderRequests.status,
      date: schema.orderRequests.orderDate,
    })
    .from(schema.orderRequests)
    .orderBy(desc(schema.orderRequests.orderDate))
    .limit(5);

  const stats = [
    {
      name: "Services",
      value: n(servicesCnt[0]?.v),
      icon: Package,
      desc: "Services actifs",
      href: "/admin/services",
    },
    {
      name: "Produits",
      value: n(productsCnt[0]?.v),
      icon: ShoppingBag,
      desc: "Produits au catalogue",
      href: "/admin/products",
    },
    {
      name: "Catégories",
      value: n(categoriesCnt[0]?.v),
      icon: FolderOpen,
      desc: "Catégories de produits",
      href: "/admin/categories",
    },
    {
      name: "Avis",
      value: n(reviewsCnt[0]?.v),
      icon: Star,
      desc: "Avis clients",
      href: "/admin/reviews",
    },
    {
      name: "Commandes",
      value: n(pendingOrdersCnt[0]?.v),
      icon: ClipboardList,
      desc: "En attente",
      href: "/admin/orders",
    },
    {
      name: "Suivis",
      value: n(followUpsCnt[0]?.v),
      icon: MessageSquare,
      desc: "Demandes de suivi",
      href: "/admin/follow-ups",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Stat tiles */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => (
          <Card
            key={s.name}
            className="transition-shadow hover:shadow-md border-emerald-200/50"
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <CardTitle className="text-sm font-medium text-emerald-900/80">
                  {s.name}
                </CardTitle>
                <div className="h-9 w-9 rounded-full bg-emerald-50 text-emerald-700 grid place-items-center ring-1 ring-emerald-100">
                  <s.icon className="h-5 w-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="text-3xl font-semibold text-emerald-900">
                {s.value.toLocaleString()}
              </div>
              <p className="text-xs text-emerald-800/70">{s.desc}</p>

              <Link
                href={s.href}
                className="mt-3 inline-flex items-center gap-1 text-sm text-emerald-700 hover:text-emerald-800"
              >
                Gérer <ArrowRight className="h-4 w-4" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 🔥 Site analytics (cards + charts) */}
      <AnalyticsSection />

      {/* Two columns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent activity (orders) */}
        <Card className="border-emerald-200/50">
          <CardHeader>
            <CardTitle className="text-emerald-900">Activité récente</CardTitle>
            <CardDescription>
              Dernières demandes de devis reçues
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Aucune commande pour le moment.
              </p>
            ) : (
              <ul className="divide-y rounded-md border">
                {recentOrders.map((o, i) => (
                  <li key={i} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-sm">
                        {o.client} <span className="text-muted-foreground">— {o.ref}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(o.date as unknown as string).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    <span
                      className={[
                        "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ring-1",
                        o.status === "pending" && "bg-yellow-50 text-yellow-800 ring-yellow-200",
                        o.status === "approved" && "bg-emerald-50 text-emerald-800 ring-emerald-200",
                        o.status === "rejected" && "bg-rose-50 text-rose-800 ring-rose-200",
                        o.status === "fulfilled" && "bg-sky-50 text-sky-800 ring-sky-200",
                        o.status === "cancelled" && "bg-zinc-50 text-zinc-700 ring-zinc-200",
                      ].filter(Boolean).join(" ")}
                    >
                      {o.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card className="border-emerald-200/50">
          <CardHeader>
            <CardTitle className="text-emerald-900">Actions rapides</CardTitle>
            <CardDescription>Gérez plus vite vos contenus</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Action href="/admin/products/new" title="Ajouter un produit" sub="Créer une nouvelle fiche produit" />
            <Action href="/admin/orders" title="Revoir les commandes" sub="Vérifier les demandes en attente" />
            <Action href="/admin/categories" title="Gérer les catégories" sub="Organiser votre catalogue" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// Small action row component
function Action({ href, title, sub }: { href: string; title: string; sub: string }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border p-3 hover:bg-emerald-50/40 transition-colors"
    >
      <p className="font-medium text-emerald-900">{title}</p>
      <p className="text-sm text-emerald-800/70">{sub}</p>
    </Link>
  );
}
