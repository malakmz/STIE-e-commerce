import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { FollowUpRequest } from "@/lib/follow-up-requests";

interface FollowUpRequestDetailProps {
  followUpRequest: FollowUpRequest;
}

const contactTypeColors = {
  "existing-order": "bg-blue-100 text-blue-800",
  "general-contact": "bg-gray-100 text-gray-800",
};

export function FollowUpRequestDetail({
  followUpRequest,
}: FollowUpRequestDetailProps) {
  const formatDateTime = (date: string | Date) => {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    return dateObj.toLocaleString("fr-FR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6 mt-6">
      <div className="space-y-4">
        <div>
          <h3 className="text-lg font-semibold">Informations du client</h3>
          <div className="mt-2 space-y-2">
            <div>
              <span className="text-sm font-medium text-gray-500">Nom :</span>
              <p className="text-sm">{followUpRequest.clientName}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Email :</span>
              <p className="text-sm">{followUpRequest.clientEmail}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">
                Téléphone :
              </span>
              <p className="text-sm">{followUpRequest.clientPhone}</p>
            </div>
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold">Détails de la demande</h3>
          <div className="mt-2 space-y-2">
            <div>
              <span className="text-sm font-medium text-gray-500">
                Type de contact :
              </span>
              <div className="mt-1">
                <Badge
                  className={contactTypeColors[followUpRequest.contactType]}
                >
                  {followUpRequest.contactType === "existing-order"
                    ? "Commande existante"
                    : "Contact général"}
                </Badge>
              </div>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">
                Créé le :
              </span>
              <p className="text-sm">
                {formatDateTime(followUpRequest.createdAt)}
              </p>
            </div>
            {followUpRequest.orderRequestId && (
              <div>
                <span className="text-sm font-medium text-gray-500">
                  Commande associée :
                </span>
                <p className="text-sm">
                  {followUpRequest.clientName
                    ? `Commande par ${followUpRequest.clientName}`
                    : "ID de la commande : " + followUpRequest.orderRequestId}
                </p>
              </div>
            )}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="text-lg font-semibold">Message</h3>
          <div className="mt-2 p-3 bg-gray-50 rounded-md">
            <p className="text-sm whitespace-pre-wrap">
              {followUpRequest.message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
