import { getProductsAdmin } from "@/lib/products";
import { getAllCategories } from "@/lib/categories";
import { ProductsDataTable } from "./products-data-table";

interface ProductsTableProps {
  searchParams: {
    page?: string;
    search?: string;
    sort?: string;
    order?: string;
    category?: string;
  };
}

export async function ProductsTable({ searchParams }: ProductsTableProps) {
  const page = Number(searchParams.page) || 1;
  const search = searchParams.search ?? "";

  // 👇 narrow SORT to the expected union
  const sort: "name" | "product_id" =
    searchParams.sort === "product_id" ? "product_id" : "name";

  // 👇 narrow ORDER to the expected union
  const order: "asc" | "desc" = searchParams.order === "desc" ? "desc" : "asc";

  const categoryId = searchParams.category ?? "";

  const [{ products, total, pages }, categories] = await Promise.all([
    getProductsAdmin(page, 10, search, sort, order, categoryId),
    getAllCategories(),
  ]);

  return (
    <ProductsDataTable
      products={products}
      categories={categories}
      total={total}
      pages={pages}
      currentPage={page}
      search={search}
      sort={sort}
      order={order}
      selectedCategory={categoryId}
    />
  );
}
