import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus } from "lucide-react";
import { ReviewsTable } from "@/components/admin/reviews-table";
import { ReviewsTableSkeleton } from "@/components/admin/reviews-table-skeleton";

interface SearchParams {
  page?: string;
  search?: string;
  sort?: string;
  order?: string;
  product?: string;
  stars?: string;
}

export default function ReviewsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
          <p className="text-gray-600">Manage customer reviews</p>
        </div>
        <Link href="/admin/reviews/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Review
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<ReviewsTableSkeleton />}>
            <ReviewsTable searchParams={searchParams} />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
