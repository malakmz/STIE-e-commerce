// ./lib/types.ts
export type Attachment = {
  name: string;        // original filename, e.g. "invoice.pdf"
  url: string;         // where the file is stored (S3, /uploads, CDN…)
  mimeType?: string;   // "application/pdf", "image/png", ...
  size?: number;       // bytes (optional)
};