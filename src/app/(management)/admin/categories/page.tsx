import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { CategoriesTable } from "@/components/admin/categories-table";
import { CategoriesTableSkeleton } from "@/components/admin/categories-table-skeleton";

interface SearchParams {
  page?: string;
  search?: string;
  sort?: string;
  order?: string;
}

export default function CategoriesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catégories</h1>
          <p className="text-gray-600">Gérer les Catégories de Produits</p>
        </div>
        <Link href="/admin/categories/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Ajouter une Catégorie
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Toutes les Catégories</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<CategoriesTableSkeleton />}>
            <CategoriesTable searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
