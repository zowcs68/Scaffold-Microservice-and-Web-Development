import { asc } from "drizzle-orm";
import { db } from "./db/client";
import { products } from "./db/schema";

export function listProducts() {
    return db.select().from(products).orderBy(asc(products.id)).all();
}

