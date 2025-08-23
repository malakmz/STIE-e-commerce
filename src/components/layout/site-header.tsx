"use client";

import Link from "next/link";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuItem,
  NavigationMenuTrigger,
  NavigationMenuContent,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";

type Category = {
  categoryId: string;
  categoryName: string;
  categoryImage: string[] | null;
};

type Props = {
  categories: Category[];
};

const linkPill =
  "px-3 py-1.5 text-sm rounded-full hover:bg-stone-100 hover:rounded-full hover:text-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus:text-neutral-50 focus:rounded-full";

export default function SiteHeader({ categories }: Props) {
  return (
    <header className="sticky top-6 z-50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4">
        {/* Logo + Company Name */}
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-full border bg-white/90 px-3 py-2 shadow-sm
                    backdrop-blur supports-[backdrop-filter]:bg-white/60
                    dark:bg-background/80 dark:border-border"
          aria-label="STIE – Home"
        >
          {/* logo placeholder (swap for <Image /> later) */}
          <div className="h-6 w-6 rounded bg-foreground/80" />

          {/* brand text (match nav pill sizing) */}
          <span className="text-base font-semibold tracking-tight group-hover:opacity-90">
            Société Tunisienne d'Impression & d'Emballage
          </span>
        </Link>

        {/* Pill bar */}
        <div className="hidden md:flex items-center gap-2 rounded-full border bg-white/90 px-2 py-1 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/60">
          <NavigationMenu>
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link href="/" className={linkPill}>
                    Accueil
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link href="/about" className={linkPill}>
                    Présentation
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuTrigger className="rounded-full px-3 py-1.5 font-normal bg-transparent hover:bg-muted/50 hover:text-emerald-600">
                  Produits
                </NavigationMenuTrigger>
                <NavigationMenuContent className="rounded-2xl p-2">
                  <ul className="grid gap-2 p-2 md:w-[420px]">
                    {categories.map((cat) => (
                      <li key={cat.categoryId}>
                        <NavigationMenuLink asChild>
                          <Link
                            href={`/products/c/${cat.categoryId}`}
                            className="block rounded-md px-3 py-2 hover:bg-muted/50 hover:text-emerald-600"
                          >
                            {cat.categoryName}
                          </Link>
                        </NavigationMenuLink>
                      </li>
                    ))}
                  </ul>
                </NavigationMenuContent>
              </NavigationMenuItem>

              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link href="/contact" className={linkPill}>
                    Contactez-Nous
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>

          {/* CTA inside the same pill bar */}
          <Button asChild size="sm" className="ml-1 rounded-full px-4">
            <Link href="/demande-devis" aria-label="Get a quote">
              Devis en Ligne
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
