import type React from "react"
import SiteHeader from "@/components/layout/site-header"
import { getCategories } from '@/lib/categories';
import SiteFooter from "@/components/layout/site-footer";



export default async function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const categories = await getCategories()
  return (
    <div className="relative">
      <SiteHeader categories={categories} />
      <main>{children}</main>
      <SiteFooter categories={categories}/>
    </div>
  )
}
