import { Suspense } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FollowUpRequestsTable } from "@/components/admin/follow-up-requests-table";
import { FollowUpRequestsTableSkeleton } from "@/components/admin/follow-up-requests-table-skeleton";

interface SearchParams {
  page?: string;
  search?: string;
  sort?: string;
  order?: string;
  contact_type?: string;
}

export default function FollowUpRequestsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Demandes De Suivi</h1>
        <p className="text-gray-600">Gérer les Demandes De Suivi des clients</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Toutes les Demandes De Suivi</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<FollowUpRequestsTableSkeleton />}>
            <FollowUpRequestsTable searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
