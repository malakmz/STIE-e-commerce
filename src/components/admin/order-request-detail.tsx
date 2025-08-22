"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  updateOrderRequestStatus,
  type OrderRequest,
} from "@/lib/order-requests";
import { toast } from "sonner";

type OrderStatus = "pending" | "approved" | "rejected" | "fulfilled";

const statusColors: Record<OrderStatus, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
  fulfilled: "bg-blue-100 text-blue-800",
};

interface OrderRequestDetailProps {
  orderRequest: OrderRequest;
}

export function OrderRequestDetail({ orderRequest }: OrderRequestDetailProps) {
  // Ensure the state is typed as the union
  const [status, setStatus] = useState<OrderStatus>(
    orderRequest.status as OrderStatus
  );
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = async () => {
    if (status === (orderRequest.status as OrderStatus)) return;

    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append("status", status);
      await updateOrderRequestStatus(orderRequest.orderRequestId, formData);

      toast.success("Order request status updated successfully");

      // Keep the new status locally (optimistic UI).
      // If you need the parent to know, expose an onUpdated callback and call it here.
      // e.g. onUpdated?.(status)
      // If orderRequest is kept in parent state, parent should update it.
    } catch (e) {
      toast.error("Failed to update order request status");
      // Optionally revert local state if you were doing optimistic updates before calling the API
      // setStatus(orderRequest.status as OrderStatus);
    } finally {
      setIsUpdating(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  return (
    <div className="space-y-6 mt-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Client Information</h3>
          <div className="mt-2 space-y-2">
            <div>
              <span className="text-sm font-medium text-gray-500">Name:</span>
              <p className="text-sm">{orderRequest.clientName}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Email:</span>
              <p className="text-sm">{orderRequest.clientEmail}</p>
            </div>
            {orderRequest.clientPhone && (
              <div>
                <span className="text-sm font-medium text-gray-500">
                  Phone:
                </span>
                <p className="text-sm">{orderRequest.clientPhone}</p>
              </div>
            )}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold">Order Details</h3>
          <div className="mt-2 space-y-2">
            <div>
              <span className="text-sm font-medium text-gray-500">
                Product:
              </span>
              <p className="text-sm">
                {orderRequest.productName || "Unknown Product"}
              </p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">
                Order Date:
              </span>
              <p className="text-sm">{formatDate(orderRequest.orderDate)}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">
                Current Status:
              </span>
              <div className="mt-1">
                {/* Use the local state so the badge updates immediately */}
                <Badge className={statusColors[status]}>{status}</Badge>
              </div>
            </div>
          </div>
        </div>

        {orderRequest.message && (
          <>
            <Separator />
            <div>
              <h3 className="text-lg font-semibold">Message</h3>
              <div className="mt-2 p-3 bg-gray-50 rounded-md">
                <p className="text-sm whitespace-pre-wrap">
                  {orderRequest.message}
                </p>
              </div>
            </div>
          </>
        )}

        <Separator />

        <div>
          <h3 className="text-lg font-semibold">Update Status</h3>
          <div className="mt-2 space-y-3">
            <Select
              value={status}
              onValueChange={(v) => setStatus(v as OrderStatus)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="fulfilled">Fulfilled</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={handleStatusUpdate}
              disabled={
                isUpdating || status === (orderRequest.status as OrderStatus)
              }
              className="w-full"
            >
              {isUpdating ? "Updating..." : "Update Status"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
