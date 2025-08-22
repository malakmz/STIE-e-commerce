import { partners } from "@/db/schema";
import { getDb } from "@/db";

export async function getPartners(){
    const db = await getDb()
    return db.select().from(partners).orderBy(partners.name)
}