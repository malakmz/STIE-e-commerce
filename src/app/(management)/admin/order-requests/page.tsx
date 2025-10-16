import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderRequestsTable } from "@/components/admin/order-requests-table";
import { OrderRequestsTableSkeleton } from "@/components/admin/order-requests-table-skeleton";

interface SearchParams {
  page?: string;
  search?: string;
  sort?: string;
  order?: string;
  status?: string;
  product?: string;
}

export default function OrderRequestsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Demandes De Commande
        </h1>
        <p className="text-gray-600">
          Gérer les Demandes De Commandes des clients
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Toutes les Demandes De Commande</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<OrderRequestsTableSkeleton />}>
            <OrderRequestsTable searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
