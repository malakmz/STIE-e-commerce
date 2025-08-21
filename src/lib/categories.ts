import {categories} from "@/db/schema";
import {getDb} from "@/db";

export async function getCategories() {
    const db = await getDb()
    return db.select().from(categories).orderBy(categories.categoryName)
}