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

export default function SiteHeader({ categories }: Props) {
  return (
    <header className="border-b">
      <div className="container mx-auto flex h-16 items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 bg-gray-400 rounded" />
          <Link href="/" className="text-xl font-bold">
            STIE
          </Link>
        </div>

        {/* Navigation Menu */}
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link href="/">Home</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link href="/">About Us</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <NavigationMenuTrigger>Products</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid gap-3 p-4 md:w-[400px]">
                  {categories.map((cat) => (
                    <li key={cat.categoryId}>
                      <NavigationMenuLink asChild>
                        <Link href={`/products/${cat.categoryId}`}>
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
                <Link href="/contact">Contact</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            <Button asChild size="sm" className="ml-2">
              <Link href="/quote" aria-label="Get a quote">
                Get a Quote
              </Link>
            </Button>
          </NavigationMenuList>
        </NavigationMenu>
      </div>
    </header>
  );
}
