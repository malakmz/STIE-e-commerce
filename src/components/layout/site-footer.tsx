"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Facebook, Instagram, Youtube, Linkedin, Mail, Phone, MapPin } from "lucide-react"

type Category = {
  categoryId: string
  categoryName: string
  categoryImage: string[] | null
}

type Props = {
  categories: Category[]
}

export default function SiteFooter({ categories }: Props) {
  return (
    <footer className="border-t bg-background relative">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-80"
        style={{ backgroundImage: "url(/images/home/footer-bg.png)" }}
      />
      <div className="absolute inset-0 bg-background/60" />
      <div className="mx-auto max-w-7xl px-4 py-10 relative z-10">
        {/* Brand + Blurb */}
        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              {/* Logo */}
              <div className="h-5 w-5 rounded-sm bg-foreground/80" />
              <span className="text-base font-medium">Société Tunisienne d'Impression et d'Emballage</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Company description: Lorem ipsum dolor sit amet, consectetur adipiscing elit. In ornare pharetra ex in
              congue. Fusce justo dui, cursus vitae lobortis at, placerat ut turpis.
            </p>
          </div>

          {/* products list */}
          <div>
            <h3 className="text-sm font-semibold text-foreground/90">Products</h3>
            <ul className="mt-3 space-y-2">
              {categories.map((cat) => (
                <li key={cat.categoryId}>
                  {" "}
                  <Link
                    href={"products/${cat.categoryId}"}
                    className="text-sm text-muted-foreground hover:text-foreground"
                  >
                    {cat.categoryName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-foreground/90">Contact Us</h3>
            <ul className="mt-3 space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPin className="mt--0.5 h-4 w-4" />
                <span>
                  51, Rue Eddabegh 2063 <br /> La Soukra -Tunisie
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a
                  className="text-emerald-800/80 hover:text-emerald-900 hover:underline"
                  href="mailto:contact.stie@gmail.com"
                >
                  contact.stie@gmail.com
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <div>
                <p className="font-medium text-emerald-900">Téléphone</p>
                <a
                  className="text-emerald-800/80 hover:text-emerald-900 hover:underline"
                  href="tel:+21697385860"
                >
                  +216 97 385 860
                </a>
                <br/>
                <a
                  className="text-emerald-800/80 hover:text-emerald-900 hover:underline"
                  href="tel:+21622074073"
                >
                  +216 22 074 073
                </a>
              </div>
              </li>
            </ul>
          </div>

          {/* Socials */}
          <div>
            <h3 className="text-sm font-semiibold text-foreground/90">Follow Us</h3>
            <div className="mt-3 flex gap-2">
              <Button asChild variant="ghost" size="icon" aria-label="Facebook">
                <Link href="/">
                  <Facebook className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="icon" aria-label="Instagram">
                <Link href="/">
                  {" "}
                  <Instagram className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="icon" aria-label="Youtube">
                <Link href="/">
                  {" "}
                  <Youtube className="w-4 h-4" />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="icon" aria-label="LinkedIn">
                <Link href="/">
                  {" "}
                  <Linkedin className="w-4 h-4" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* divider */}
        <div className="my-8">
          <Separator />
        </div>

        {/* bottom bar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} STIE </p>
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {/* legal links */}
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
              Privacy Policy
            </Link>
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
              Terms of Use
            </Link>
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
              Sales and Refunds
            </Link>
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
              Legal
            </Link>
            <Link className="text-sm text-muted-foreground hover:text-foreground" href="/">
              Site Map
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
