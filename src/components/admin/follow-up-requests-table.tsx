import { getFollowUpRequests } from "@/lib/follow-up-requests";
import { FollowUpRequestsDataTable } from "./follow-up-requests-data-table";

interface FollowUpRequestsTableProps {
  searchParams: {
    page?: string;
    search?: string;
    sort?: string;
    order?: string;
    contact_type?: string;
  };
}

export async function FollowUpRequestsTable({
  searchParams,
}: FollowUpRequestsTableProps) {
  const page = Number(searchParams.page) || 1;
  const search = searchParams.search ?? "";

  // (optional) normalize sort to what your lib expects
  // if your lib uses camelCase: clientName | contactType | createdAt
  const sort = (() => {
    const s = searchParams.sort ?? "createdAt";
    if (s === "client_name") return "clientName";
    if (s === "contact_type") return "contactType";
    if (s === "created_at") return "createdAt";
    return s; // assume already valid
  })();

  // ✅ narrow order to the union
  const order: "asc" | "desc" = searchParams.order === "asc" ? "asc" : "desc";

  const contactType = searchParams.contact_type ?? "";

  const { followUpRequests, total, pages } = await getFollowUpRequests(
    page,
    10,
    search,
    sort,
    order, // <- now correctly typed
    contactType
  );

  return (
    <FollowUpRequestsDataTable
      followUpRequests={followUpRequests}
      total={total}
      pages={pages}
      currentPage={page}
      search={search}
      sort={sort}
      order={order} // you can keep this as string in props or type it as 'asc' | 'desc'
      selectedContactType={contactType}
    />
  );
}
