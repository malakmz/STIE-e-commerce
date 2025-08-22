import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewForm } from "@/components/admin/review-form";
import { getReview } from "@/lib/reviews";

export default async function EditReviewPage({
  params,
}: {
  params: { id: string };
}) {
  const review = await getReview(params.id);

  if (!review) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Edit Review</h1>
        <p className="text-gray-600">Update review information</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Review Details</CardTitle>
        </CardHeader>
        <CardContent>
          <ReviewForm review={review} />
        </CardContent>
      </Card>
    </div>
  );
}
