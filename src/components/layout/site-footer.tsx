"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

// ✅ use the SAME Category type used everywhere else
import type { Category } from "@/lib/categories";

type Props = {
  categories: Category[];
};

export default function SiteFooter({ categories }: Props) {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto max-w-7xl px-4 py-10">
        {/* Brand + Blurb */}
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {/* Logo placeholder */}
              <div className="h-5 w-5 rounded-sm bg-foreground/80" />
              <span className="text-base font-medium">
                Société Tunisienne d&apos;Impression et d&apos;Emballage
              </span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Company description: Lorem ipsum dolor sit amet, consectetur
              adipiscing elit. In ornare pharetra ex in congue. Fusce justo dui,
              cursus vitae lobortis at, placerat ut turpis.
            </p>
          </div>

          {/* Products list */}
          <div>
            <h3 className="text-sm font-semibold text-foreground/90">
              Products
            </h3>
            <ul className="mt-3 space-y-2">
              {categories.map((cat) => (
                <li key={cat.category_id}>
                  <Link
                    href={`/products/${cat.category_id}`}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {cat.category_name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-foreground/90">
              Contact Us
            </h3>
            <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="-mt-0.5 h-4 w-4" />
                <span>
                  51, Rue Eddabegh 2063
                  <br />
                  La Soukra - Tunisie
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <Link
                  href="mailto:contact.stie@gmail.com"
                  className="hover:text-foreground"
                >
                  contact.stie@gmail.com
                </Link>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <div className="space-y-1">
                  <Link
                    href="tel:+21697385860"
                    className="hover:text-foreground"
                  >
                    +216 97 385 860
                  </Link>
                  <br />
                  <Link
                    href="tel:+21622074073"
                    className="hover:text-foreground"
                  >
                    +216 22 074 073
                  </Link>
                </div>
              </li>
            </ul>
          </div>

          {/* Socials */}
          <div>
            <h3 className="text-sm font-semibold text-foreground/90">
              Follow Us
            </h3>
            <div className="mt-3 flex gap-2">
              <Button asChild variant="ghost" size="icon" aria-label="Facebook">
                <Link href="/">
                  <Facebook className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="ghost"
                size="icon"
                aria-label="Instagram"
              >
                <Link href="/">
                  <Instagram className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="icon" aria-label="YouTube">
                <Link href="/">
                  <Youtube className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="icon" aria-label="LinkedIn">
                <Link href="/">
                  <Linkedin className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="my-8">
          <Separator />
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} STIE
          </p>
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link
              className="text-sm text-muted-foreground hover:text-foreground"
              href="/"
            >
              Privacy Policy
            </Link>
            <Link
              className="text-sm text-muted-foreground hover:text-foreground"
              href="/"
            >
              Terms of Use
            </Link>
            <Link
              className="text-sm text-muted-foreground hover:text-foreground"
              href="/"
            >
              Sales and Refunds
            </Link>
            <Link
              className="text-sm text-muted-foreground hover:text-foreground"
              href="/"
            >
              Legal
            </Link>
            <Link
              className="text-sm text-muted-foreground hover:text-foreground"
              href="/"
            >
              Site Map
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
