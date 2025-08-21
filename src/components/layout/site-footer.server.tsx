import { getCategories } from "@/lib/categories";
import SiteFooter from "./site-footer";
import { categories } from '../../db/schema/categories';

export default async function SiteFooterServer() {
    const categories = await getCategories()
    return <SiteFooter categories={categories}/>
}