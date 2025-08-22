import {services} from "@/db/schema";
import {getDb} from "@/db";

export async function getServices(){
    const db = await getDb()
    return db.select().from(services).orderBy(services.name)
}