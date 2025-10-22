// app/(management)/admin/partners/new/page.tsx
import { PartnerForm } from "@/components/admin/partner-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewPartnerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ajouter un partenaire</h1>
        <p className="text-gray-600">Créer un nouveau partenaire</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Service Details</CardTitle>
        </CardHeader>
        <CardContent>
          <PartnerForm />
        </CardContent>
      </Card>
    </div>
  );
}
