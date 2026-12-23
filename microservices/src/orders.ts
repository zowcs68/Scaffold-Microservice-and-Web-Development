import { and, eq } from "drizzle-orm";
import type { BaseSQLiteDatabase } from "drizzle-orm/sqlite-core";
import { orderItems, orders, products } from "./db/schema";

// Sync only: an async transaction callback would commit before its writes finish.
type Db<TSchema extends Record<string, unknown>> = BaseSQLiteDatabase<"sync", void, TSchema>;

export type CreateOrderResult =
  | { result: "created"; orderId: string }
  | { result: "invalid_input" }
  | { result: "product_not_found" };

export type CancelOrderResult =
  | { result: "cancelled" }
  | { result: "order_not_found" }
  | { result: "invalid_transition" };

export type GetOrderResult =
  | {
      result: "found";
      order: typeof orders.$inferSelect;
      items: (typeof orderItems.$inferSelect)[];
    }
  | { result: "order_not_found" };

class ProductNotFound extends Error {}

/** Picks only productId and quantity; any other field in the request is ignored. */
function parseInput(input: unknown): { productId: string; quantity: number } | null {
  if (typeof input !== "object" || input === null) return null;
  const { productId, quantity } = input as Record<string, unknown>;
  if (typeof productId !== "string" || productId.length === 0) return null;
  if (typeof quantity !== "number" || !Number.isInteger(quantity)) return null;
  if (quantity < 1 || quantity > 5) return null;
  return { productId, quantity };
}

export function createOrder<TSchema extends Record<string, unknown>>(
  db: Db<TSchema>,
  actorId: string,
  input: unknown,
): CreateOrderResult {
  const parsed = parseInput(input);
  if (!parsed) return { result: "invalid_input" };

  const orderId = crypto.randomUUID();

  try {
    db.transaction((tx) => {
      tx.insert(orders)
        .values({ id: orderId, ownerId: actorId, status: "pending", createdAt: new Date() })
        .run();

      const product = tx
        .select({ name: products.name, priceSatang: products.priceSatang })
        .from(products)
        .where(eq(products.id, parsed.productId))
        .get();
      // Throwing rolls back the order inserted above.
      if (!product) throw new ProductNotFound();

      tx.insert(orderItems)
        .values({
          orderId,
          productId: parsed.productId,
          productNameSnapshot: product.name,
          unitPriceSatang: product.priceSatang,
          quantity: parsed.quantity,
        })
        .run();
    });
  } catch (error) {
    if (error instanceof ProductNotFound) return { result: "product_not_found" };
    throw error;
  }

  return { result: "created", orderId };
}

export function getOrder<TSchema extends Record<string, unknown>>(
  db: Db<TSchema>,
  actorId: string,
  orderId: string,
): GetOrderResult {
  const order = db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId)))
    .get();
  if (!order) return { result: "order_not_found" };

  const items = db.select().from(orderItems).where(eq(orderItems.orderId, orderId)).all();
  return { result: "found", order, items };
}

export function cancelOrder<TSchema extends Record<string, unknown>>(
  db: Db<TSchema>,
  actorId: string,
  orderId: string,
): CancelOrderResult {
  const ownedOrder = and(eq(orders.id, orderId), eq(orders.ownerId, actorId));

  return db.transaction(
    (tx): CancelOrderResult => {
      const order = tx.select({ status: orders.status }).from(orders).where(ownedOrder).get();
      if (!order) return { result: "order_not_found" };
      if (order.status !== "pending") return { result: "invalid_transition" };

      tx.update(orders).set({ status: "cancelled" }).where(ownedOrder).run();
      return { result: "cancelled" };
    },
    // Take the write lock before reading, so the status cannot change in between.
    { behavior: "immediate" },
  );
}