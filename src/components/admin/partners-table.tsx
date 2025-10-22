// app/(management)/admin/partners/partners-table.tsx
import { getPartnersAdmin } from "@/lib/partners";
import { PartnersDataTable } from "./partners-data-table";

interface PartnersTableProps {
  searchParams: {
    page?: string;
    search?: string;
    sort?: string;
    order?: string;
  };
}

export async function PartnersTable({ searchParams }: PartnersTableProps) {
  const page = Number(searchParams.page) || 1;
  const search = searchParams.search || "";
  const allowedSorts = ["name", "partner_id"] as const;
  const sort = allowedSorts.includes(searchParams.sort as any)
    ? (searchParams.sort as "name" | "partner_id")
    : "name";
  const allowedOrders = ["asc", "desc"] as const;
  const order: "asc" | "desc" = allowedOrders.includes(
    searchParams.order as any
  )
    ? (searchParams.order as "asc" | "desc")
    : "asc";

  const { partners, total, pages } = await getPartnersAdmin(
    page,
    10,
    search,
    sort,
    order
  );

  return (
    <PartnersDataTable
      partners={partners}
      total={total}
      pages={pages}
      currentPage={page}
      search={search}
      sort={sort}
      order={order}
    />
  );
}
