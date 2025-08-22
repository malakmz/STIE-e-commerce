import { getCategoriesAdmin } from "@/lib/categories";
import { CategoriesDataTable } from "./categories-data-table";

interface CategoriesTableProps {
  searchParams: {
    page?: string;
    search?: string;
    sort?: string;
    order?: string;
  };
}

export async function CategoriesTable({ searchParams }: CategoriesTableProps) {
  const page = Number(searchParams.page) || 1;
  const search = searchParams.search || "";
  const sort: "category_name" | "category_id" =
    searchParams.sort === "category_id" ? "category_id" : "category_name";

  const order: "asc" | "desc" = searchParams.order === "desc" ? "desc" : "asc";
  const { categories, total, pages } = await getCategoriesAdmin(
    page,
    10,
    search,
    sort,
    order
  );

  return (
    <CategoriesDataTable
      categories={categories}
      total={total}
      pages={pages}
      currentPage={page}
      search={search}
      sort={sort}
      order={order}
    />
  );
}
