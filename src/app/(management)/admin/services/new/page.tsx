import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ServiceForm } from "@/components/admin/service-form";

export default function NewServicePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Ajouter un nouveau service
        </h1>
        <p className="text-gray-600">Créer une nouvelle offre de services</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails du Service</CardTitle>
        </CardHeader>
        <CardContent>
          <ServiceForm />
        </CardContent>
      </Card>
    </div>
  );
}
