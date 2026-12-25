import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  status: text("status").notNull(),
  createdAt: text("created_at").notNull(),
});

export const orderItems = sqliteTable("order_items", {
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id),
  // อ้างถึงสินค้าของ Catalog แบบค่าธรรมดา ไม่มี foreign key ข้ามฐานข้อมูล
  productId: text("product_id").notNull(),
  productNameSnapshot: text("product_name_snapshot").notNull(),
  unitPriceSatang: integer("unit_price_satang").notNull(),
  quantity: integer("quantity").notNull(),
});
