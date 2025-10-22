"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Edit, Trash2, Search, ChevronLeft, ChevronRight, ArrowUpDown, ExternalLink,
} from "lucide-react";
import {
  deletePartner, deletePartners, type Partner,
} from "@/lib/partners";
import { toast } from "sonner";

interface PartnersDataTableProps {
  partners: Partner[];
  total: number;
  pages: number;
  currentPage: number;
  search: string;
  sort: string;
  order: string;
}

export function PartnersDataTable({
  partners, total, pages, currentPage, search, sort, order,
}: PartnersDataTableProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [searchValue, setSearchValue] = useState(search);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();

  const updateSearchParams = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => (v === null ? params.delete(k) : params.set(k, v)));
    router.push(`/admin/partners?${params.toString()}`);
  };

  const handleSearch = () => updateSearchParams({ search: searchValue || null, page: "1" });
  const handleSort = (col: string) => {
    const newOrder = sort === col && order === "asc" ? "desc" : "asc";
    updateSearchParams({ sort: col, order: newOrder, page: "1" });
  };

  const handleSelectAll = (checked: boolean) => {
    setSelected(checked ? partners.map((p) => p.partner_id) : []);
  };
  const handleSelect = (id: string, checked: boolean) => {
    setSelected((prev) => (checked ? [...prev, id] : prev.filter((x) => x !== id)));
  };

  const handleDeleteOne = async (id: string) => {
    setIsDeleting(true);
    try {
      await deletePartner(id);
      toast.success("Partenaire supprimé", { description: "Le partenaire a été supprimé avec succès." });
    } catch {
      toast.error("Erreur", { description: "Échec de la suppression du partenaire." });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    setIsDeleting(true);
    try {
      await deletePartners(selected);
      toast.success("Suppression multiple", { description: `${selected.length} partenaire(s) supprimé(s).` });
      setSelected([]);
    } catch {
      toast.error("Erreur", { description: "Échec de la suppression des partenaires." });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Rechercher des partenaires…"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="w-64"
          />
          <Button onClick={handleSearch} variant="outline" size="sm" aria-label="Rechercher">
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {selected.length > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={isDeleting}>
                <Trash2 className="mr-2 h-4 w-4" />
                Supprimer la sélection ({selected.length})
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer des partenaires</AlertDialogTitle>
                <AlertDialogDescription>
                  Voulez-vous vraiment supprimer {selected.length} partenaire(s) ? Cette action est irréversible.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction onClick={handleBulkDelete}>
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selected.length === partners.length && partners.length > 0}
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead>
                <Button variant="ghost" onClick={() => handleSort("name")} className="h-auto p-0 font-semibold">
                  Nom
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              </TableHead>
              <TableHead>Site web</TableHead>
              <TableHead>Logo</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {partners.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  Aucun partenaire trouvé
                </TableCell>
              </TableRow>
            ) : (
              partners.map((p) => (
                <TableRow key={p.partner_id}>
                  <TableCell>
                    <Checkbox
                      checked={selected.includes(p.partner_id)}
                      onCheckedChange={(checked) => handleSelect(p.partner_id, checked as boolean)}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>
                    {p.website ? (
                      <a href={p.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-emerald-700 hover:underline">
                        {p.website}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {p.logo ? (
                      <img src={p.logo} alt={`${p.name} logo`} className="h-8 w-8 rounded object-cover ring-1 ring-slate-200" />
                    ) : (
                      <Badge variant="secondary">Aucun logo</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Link href={`/admin/partners/${p.partner_id}`}>
                        <Button variant="ghost" size="sm" aria-label="Modifier">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </Link>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="sm" disabled={isDeleting} aria-label="Supprimer">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Supprimer le partenaire</AlertDialogTitle>
                            <AlertDialogDescription>
                              Voulez-vous vraiment supprimer « {p.name} » ? Cette action est irréversible.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Annuler</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteOne(p.partner_id)}>
                              Supprimer
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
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
            Affichage de {(currentPage - 1) * 10 + 1} à {Math.min(currentPage * 10, total)} sur {total} partenaire(s)
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateSearchParams({ page: String(currentPage - 1) })}
              disabled={currentPage <= 1}
            >
              <ChevronLeft className="h-4 w-4" />
              Précédent
            </Button>
            <span className="text-sm">Page {currentPage} sur {pages}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateSearchParams({ page: String(currentPage + 1) })}
              disabled={currentPage >= pages}
            >
              Suivant
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
