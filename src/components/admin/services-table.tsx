import { getServices as getServicesAdmin } from "@/lib/services";
import { ServicesDataTable } from "./services-data-table";

interface ServicesTableProps {
  searchParams: {
    page?: string;
    search?: string;
    sort?: string;
    order?: string;
  };
}

export async function ServicesTable({ searchParams }: ServicesTableProps) {
  const page = Number(searchParams.page) || 1;
  const search = searchParams.search || "";
  const allowedSorts = ["name", "service_id"] as const;
  const sort = allowedSorts.includes(searchParams.sort as any)
    ? (searchParams.sort as "name" | "service_id")
    : "name";
  const allowedOrders = ["asc", "desc"] as const;
  const order: "asc" | "desc" = allowedOrders.includes(
    searchParams.order as any
  )
    ? (searchParams.order as "asc" | "desc")
    : "asc";

  const { services, total, pages } = await getServicesAdmin(
    page,
    10,
    search,
    sort,
    order
  );

  return (
    <ServicesDataTable
      services={services}
      total={total}
      pages={pages}
      currentPage={page}
      search={search}
      sort={sort}
      order={order}
    />
  );
}
