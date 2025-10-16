import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { ServicesTable } from "@/components/admin/services-table";
import { ServicesTableSkeleton } from "@/components/admin/services-table-skeleton";

interface SearchParams {
  page?: string;
  search?: string;
  sort?: string;
  order?: string;
}

export default function ServicesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-gray-600">Gérez vos offres de Services</p>
        </div>
        <Link href="/admin/services/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Ajouter un Service
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tous les Services</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<ServicesTableSkeleton />}>
            <ServicesTable searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
