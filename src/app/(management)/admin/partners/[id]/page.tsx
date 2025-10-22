// app/(management)/admin/partners/[id]/page.tsx
import { getPartner } from "@/lib/partners";
import { PartnerForm } from "@/components/admin/partner-form";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function EditPartnerPage({ params }: { params: { id: string } }) {
  const partner = await getPartner(params.id);
  if (!partner) return notFound();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Modifier un partenaire</h1>
        <p className="text-gray-600">Mettre à jour les informations du partenaire</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Détails du partenaire</CardTitle>
        </CardHeader>
        <CardContent>
          <PartnerForm partner={partner} />
        </CardContent>
      </Card>
    </div>
  );;
}
