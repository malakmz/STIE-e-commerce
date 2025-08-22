"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Eye,
} from "lucide-react";
import type { FollowUpRequest } from "@/lib/follow-up-requests";
import { FollowUpRequestDetail } from "./follow-up-request-detail";

interface FollowUpRequestsDataTableProps {
  followUpRequests: FollowUpRequest[];
  total: number;
  pages: number;
  currentPage: number;
  search: string;
  sort: string;
  order: string;
  selectedContactType: string;
}

const contactTypeColors = {
  "existing-order": "bg-blue-100 text-blue-800",
  "general-contact": "bg-gray-100 text-gray-800",
};

export function FollowUpRequestsDataTable({
  followUpRequests,
  total,
  pages,
  currentPage,
  search,
  sort,
  order,
  selectedContactType,
}: FollowUpRequestsDataTableProps) {
  const [searchValue, setSearchValue] = useState(search);
  const [selectedFollowUpRequest, setSelectedFollowUpRequest] =
    useState<FollowUpRequest | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateSearchParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    });
    router.push(`/admin/follow-up-requests?${params.toString()}`);
  };

  const handleSearch = () => {
    updateSearchParams({ search: searchValue || null, page: "1" });
  };

  const handleSort = (column: string) => {
    const newOrder = sort === column && order === "asc" ? "desc" : "asc";
    updateSearchParams({ sort: column, order: newOrder, page: "1" });
  };

  const handleContactTypeFilter = (contactType: string) => {
    updateSearchParams({ contact_type: contactType || null, page: "1" });
  };

  const formatDateTime = (date: string | Date) => {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return dateObj.toLocaleString();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search follow-up requests..."
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-64"
          />
          <Button onClick={handleSearch} variant="outline" size="sm">
            <Search className="h-4 w-4" />
          </Button>
          <Select
            value={selectedContactType}
            onValueChange={handleContactTypeFilter}
          >
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="existing-order">Existing Order</SelectItem>
              <SelectItem value="general-contact">General Contact</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort("client_name")}
                  className="h-auto p-0 font-semibold"
                >
                  Client
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort("contact_type")}
                  className="h-auto p-0 font-semibold"
                >
                  Type
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Message</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  onClick={() => handleSort("created_at")}
                  className="h-auto p-0 font-semibold"
                >
                  Created
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {followUpRequests.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center py-8 text-muted-foreground"
                >
                  No follow-up requests found
                </TableCell>
              </TableRow>
            ) : (
              followUpRequests.map((followUpRequest) => (
                <TableRow key={followUpRequest.followUpRequestId}>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {followUpRequest.clientName}
                      </div>
                      <div className="text-sm text-gray-500">
                        {followUpRequest.clientEmail}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={contactTypeColors[followUpRequest.contactType]}
                    >
                      {followUpRequest.contactType.replace("-", " ")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {followUpRequest.message.length > 100
                        ? `${followUpRequest.message.substring(0, 100)}...`
                        : followUpRequest.message}
                    </span>
                  </TableCell>
                  <TableCell>
                    {formatDateTime(followUpRequest.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Sheet>
                      <SheetTrigger asChild>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            setSelectedFollowUpRequest(followUpRequest)
                          }
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </SheetTrigger>
                      <SheetContent className="w-[600px] sm:w-[540px]">
                        <SheetHeader>
                          <SheetTitle>Follow-up Request Details</SheetTitle>
                        </SheetHeader>
                        {selectedFollowUpRequest && (
                          <FollowUpRequestDetail
                            followUpRequest={selectedFollowUpRequest}
                          />
                        )}
                      </SheetContent>
                    </Sheet>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing {(currentPage - 1) * 10 + 1} to{" "}
            {Math.min(currentPage * 10, total)} of {total} follow-up requests
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                updateSearchParams({ page: String(currentPage - 1) })
              }
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <span className="text-sm">
              Page {currentPage} of {pages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                updateSearchParams({ page: String(currentPage + 1) })
              }
              disabled={currentPage >= pages}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
