import { getReviews } from "@/lib/reviews";
import { getAllProducts } from "@/lib/products";
import { ReviewsDataTable } from "./reviews-data-table";

interface ReviewsTableProps {
  searchParams: {
    page?: string;
    search?: string;
    sort?: string;
    order?: string;
    product?: string;
    stars?: string;
  };
}

export async function ReviewsTable({ searchParams }: ReviewsTableProps) {
  const page = Number(searchParams.page) || 1;
  const search = searchParams.search ?? "";

  // narrow SORT to allowed keys used by your getReviews implementation
  type ReviewSort =
    | "nb_stars"
    | "product_name"
    | "review_id" // snake_case (URL)
    | "nbStars"
    | "productName"
    | "reviewId"; // camelCase (internal)

  const asReviewSort = (v?: string): ReviewSort => {
    switch (v) {
      case "nb_stars":
      case "nbStars":
        return "nb_stars"; // or "nbStars" — both are accepted by the API we wrote
      case "product_name":
      case "productName":
        return "product_name";
      case "review_id":
      case "reviewId":
        return "review_id";
      default:
        return "nb_stars";
    }
  };

  const sort: ReviewSort = asReviewSort(searchParams.sort);

  // narrow ORDER to the union
  const order: "asc" | "desc" = searchParams.order === "asc" ? "asc" : "desc";

  const productId = searchParams.product ?? "";
  const stars = searchParams.stars ?? "";

  const [{ reviews, total, pages }, products] = await Promise.all([
    getReviews(page, 10, search, sort, order, productId, stars),
    getAllProducts(),
  ]);

  return (
    <ReviewsDataTable
      reviews={reviews}
      products={products}
      total={total}
      pages={pages}
      currentPage={page}
      search={search}
      sort={sort}
      order={order}
      selectedProduct={productId}
      selectedStars={stars}
    />
  );
}
