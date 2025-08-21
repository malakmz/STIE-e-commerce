import { getCategories } from "@/lib/categories";
import SiteHeader from "./site-header";

export default async function SiteHeaderServer(){
    const categories = await getCategories()
    return <SiteHeader categories={categories}/>
}