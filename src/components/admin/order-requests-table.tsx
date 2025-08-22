import { getOrderRequests } from "@/lib/order-requests";
import { getAllProducts } from "@/lib/products";
import { OrderRequestsDataTable } from "./order-requests-data-table";

interface OrderRequestsTableProps {
  searchParams: {
    page?: string;
    search?: string;
    sort?: string;
    order?: string;
    status?: string;
    product?: string;
  };
}

export async function OrderRequestsTable({
  searchParams,
}: OrderRequestsTableProps) {
  const page = Number(searchParams.page) || 1;
  const search = searchParams.search ?? "";
  const sort = searchParams.sort ?? "order_date";

  // 👇 narrow to the union type
  const order: "asc" | "desc" = searchParams.order === "asc" ? "asc" : "desc";

  const status = searchParams.status ?? "";
  const productId = searchParams.product ?? "";

  const [{ orderRequests, total, pages }, products] = await Promise.all([
    getOrderRequests(page, 10, search, sort, order, status, productId),
    getAllProducts(),
  ]);

  return (
    <OrderRequestsDataTable
      orderRequests={orderRequests}
      products={products}
      total={total}
      pages={pages}
      currentPage={page}
      search={search}
      sort={sort}
      order={order} // safe
      selectedStatus={status}
      selectedProduct={productId}
    />
  );
}
