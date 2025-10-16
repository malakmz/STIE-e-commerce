import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceForm } from "@/components/admin/service-form";
import { getService } from "@/lib/services";

export default async function EditServicePage({
  params,
}: {
  params: { id: string };
}) {
  const service = await getService(params.id);

  if (!service) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Modifier le Service
        </h1>
        <p className="text-gray-600">
          Mettre à jour les informations du service
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails du Service</CardTitle>
        </CardHeader>
        <CardContent>
          <ServiceForm service={service} />
        </CardContent>
      </Card>
    </div>
  );
}
