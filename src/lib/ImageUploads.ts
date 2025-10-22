// lib/ImageUpload.ts
import path from "path";
import { mkdir, writeFile } from "fs/promises";
import { createHash } from "crypto";

export type UploadEntity = "services" | "categories" | "products" | "partners";

export type SaveOptions = {
  /** Nom du champ dans le formulaire (par défaut: "images") */
  fieldName?: string;
  /** Sous-dossier supplémentaire: ex. un id, un slug... (facultatif) */
  subdir?: string;
  /** Taille max (octets) par fichier — par défaut 5 Mo */
  maxFileSizeBytes?: number;
  /** Nombre max de fichiers à accepter — par défaut illimité */
  maxFiles?: number;
  /** N'accepter que les mime-types images */
  imagesOnly?: boolean;
};

const DEFAULTS: Required<Omit<SaveOptions, "subdir" | "fieldName">> = {
  maxFileSizeBytes: 5 * 1024 * 1024, // 5MB
  maxFiles: Number.POSITIVE_INFINITY,
  imagesOnly: true,
};

function getExtFromFile(file: File): string {
  // 1) depuis le nom
  const fromName = file.name?.split(".").pop();
  if (fromName && fromName.length <= 5) return `.${fromName.toLowerCase()}`;

  // 2) depuis le mime-type
  const mime = file.type || "";
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/avif": ".avif",
    "image/svg+xml": ".svg",
  };
  return map[mime] || ".bin";
}

/**
 * Sauvegarde des fichiers envoyés via FormData (clé "images" par défaut) dans
 * /public/uploads/<entity>[/subdir] et renvoie les URLs publiques en array.
 *
 * Exemple:
 * const urls = await saveImagesFromFormData(formData, "services", { subdir: serviceId });
 */
export async function saveImagesFromFormData(
  formData: FormData,
  entity: UploadEntity,
  opts: SaveOptions = {}
): Promise<string[]> {
  const field = opts.fieldName ?? "images";
  const options: Required<Omit<SaveOptions, "subdir" | "fieldName">> = {
    ...DEFAULTS,
    ...(opts as any),
  };

  // Récupérer les fichiers
  const files = formData
    .getAll(field)
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length === 0) return [];

  // Appliquer limites / validations
  const selected = files.slice(0, options.maxFiles).filter((file) => {
    if (options.imagesOnly && !String(file.type).startsWith("image/")) {
      return false;
    }
    if (file.size > options.maxFileSizeBytes) {
      return false;
    }
    return true;
  });

  if (selected.length === 0) return [];

  // Construire le chemin physique
  const parts = ["public", "uploads", entity];
  if (opts.subdir) parts.push(opts.subdir);
  const dir = path.join(process.cwd(), ...parts);
  await mkdir(dir, { recursive: true });

  // Sauvegarde & URLs
  const urls: string[] = [];
  for (const file of selected) {
    const ab = await file.arrayBuffer();
    const buf = Buffer.from(ab);
    const ext = getExtFromFile(file);

    // Nom de fichier unique "timestamp-hash.ext"
    const hash = createHash("sha1").update(buf).digest("hex").slice(0, 16);
    const filename = `${Date.now()}-${hash}${ext}`;
    const filepath = path.join(dir, filename);

    await writeFile(filepath, buf);

    // URL publique (servie depuis /public)
    const publicPath = ["/uploads", entity];
    if (opts.subdir) publicPath.push(opts.subdir);
    publicPath.push(filename);

    urls.push(publicPath.join("/"));
  }

  return urls;
}

/**
 * Helper pratique: lit les fichiers depuis FormData, retourne un tableau File[]
 * (utile si tu veux faire d’autres traitements).
 */
export function getFilesFromFormData(
  formData: FormData,
  fieldName = "images"
): File[] {
  return formData
    .getAll(fieldName)
    .filter((f): f is File => f instanceof File && f.size > 0);
}
