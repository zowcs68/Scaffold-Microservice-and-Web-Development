import { expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { db } from "../src/db/client";
import { products } from "../src/db/schema";

test("rollback เมื่อเพิ่ม code ซ้ำ", () => {
    const code = "A01";
    const before = db.select().from(products)
        .where(eq(products.sku, code)).all();
    expect(before).toEqual([]);

    let firstInserted = false;
    expect(() => db.transaction((tx) => {
        tx.insert(products).values({ id: crypto.randomUUID(), sku: code, name: "Item A", priceCents: 1000, createdAt: new Date() }).run();
        firstInserted = true;
        tx.insert(products).values({ id: crypto.randomUUID(), sku: code, name: "Item B", priceCents: 1500, createdAt: new Date() }).run();
    })).toThrow();

    expect(firstInserted).toBe(true);
    const after = db.select().from(products)
        .where(eq(products.sku, code)).all();
    expect(after).toEqual([]);
});
