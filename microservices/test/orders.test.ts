import { Database } from "bun:sqlite";
import { afterEach, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { generateSQLiteDrizzleJson, generateSQLiteMigration } from "drizzle-kit/api";
import * as schema from "../src/db/schema";
import { cancelOrder, createOrder, getOrder } from "../src/orders";

const { orderItems, orders, products } = schema;
const A = "user-a";
const B = "user-b";

let ddl: string[];
let sqlite: Database;
let db: ReturnType<typeof open>;

function open(client: Database) {
  return drizzle(client, { schema });
}

beforeAll(async () => {
  // Build the tables from schema.ts, so the tests cannot drift from it.
  ddl = await generateSQLiteMigration(
    await generateSQLiteDrizzleJson({}),
    await generateSQLiteDrizzleJson(schema),
  );
});

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.run("PRAGMA foreign_keys = ON");
  for (const statement of ddl) sqlite.run(statement);
  db = open(sqlite);
  db.insert(products)
    .values({ id: "pen-01", sku: "PEN-01", name: "Blue Pen", priceSatang: 1500, createdAt: new Date() })
    .run();
});

afterEach(() => sqlite.close());

const allOrders = () => db.select().from(orders).all();
const allItems = () => db.select().from(orderItems).all();

function expectNoRows() {
  expect(allOrders()).toHaveLength(0);
  expect(allItems()).toHaveLength(0);
}

function place(input: unknown = { productId: "pen-01", quantity: 2 }) {
  const created = createOrder(db, A, input);
  if (created.result !== "created") throw new Error(`expected created, got ${created.result}`);
  return created.orderId;
}

const statusOf = (id: string) => db.select().from(orders).where(eq(orders.id, id)).get()?.status;

describe("createOrder", () => {
  test("example: stores a pending order and a price snapshot", () => {
    const id = place();
    expect(allOrders()).toEqual([
      { id, ownerId: A, status: "pending", createdAt: expect.any(Date) },
    ]);
    expect(allItems()).toEqual([
      { orderId: id, productId: "pen-01", productNameSnapshot: "Blue Pen", unitPriceSatang: 1500, quantity: 2 },
    ]);
  });

  test.each([1, 5])("cases 1-2: accepts boundary quantity %p", (quantity) => {
    const id = place({ productId: "pen-01", quantity });
    expect(statusOf(id)).toBe("pending");
    expect(allItems()[0]?.quantity).toBe(quantity);
  });

  test.each([0, 6, -1, 1.5])("cases 3-6: rejects quantity %p", (quantity) => {
    expect(createOrder(db, A, { productId: "pen-01", quantity })).toEqual({ result: "invalid_input" });
    expectNoRows();
  });

  test.each([
    null,
    "pen-01",
    {},
    { quantity: 2 },
    { productId: "", quantity: 2 },
    { productId: 1, quantity: 2 },
    { productId: "pen-01" },
    { productId: "pen-01", quantity: "2" },
    { productId: "pen-01", quantity: Number.NaN },
  ])("rejects malformed input %p", (input) => {
    expect(createOrder(db, A, input)).toEqual({ result: "invalid_input" });
    expectNoRows();
  });

  test("case 7: unknown product leaves no rows", () => {
    expect(createOrder(db, A, { productId: "nope", quantity: 2 })).toEqual({ result: "product_not_found" });
    expectNoRows();
  });

  test("case 8: ignores price, name and owner sent by the client", () => {
    const id = place({
      productId: "pen-01",
      quantity: 2,
      priceCents: 1,
      unitPriceCents: 1,
      productNameSnapshot: "Fake",
      ownerId: B,
      status: "confirmed",
    });
    expect(allOrders()[0]).toMatchObject({ id, ownerId: A, status: "pending" });
    expect(allItems()[0]).toMatchObject({ unitPriceSatang: 1500, productNameSnapshot: "Blue Pen" });
  });

  test("case 9: old order keeps its snapshot after the product changes", () => {
    const id = place();
    db.update(products).set({ name: "Red Pen", priceSatang: 9900 }).where(eq(products.id, "pen-01")).run();
    expect(getOrder(db, A, id)).toMatchObject({
      result: "found",
      items: [{ productNameSnapshot: "Blue Pen", unitPriceSatang: 1500 }],
    });
  });

  test("case 10: failed item insert rolls back the order", () => {
    sqlite.run(
      "CREATE TRIGGER fail_item BEFORE INSERT ON order_items BEGIN SELECT RAISE(ABORT, 'simulated failure'); END",
    );
    expect(() => createOrder(db, A, { productId: "pen-01", quantity: 2 })).toThrow();
    expectNoRows();
  });
});

describe("ownership and transitions", () => {
  test("case 11: another user cannot read the order", () => {
    const id = place();
    expect(getOrder(db, B, id)).toEqual({ result: "order_not_found" });
  });

  test("case 12: another user cannot cancel the order", () => {
    const id = place();
    expect(cancelOrder(db, B, id)).toEqual({ result: "order_not_found" });
    expect(statusOf(id)).toBe("pending");
  });

  test("unknown order id", () => {
    expect(cancelOrder(db, A, "missing")).toEqual({ result: "order_not_found" });
  });

  test("case 13: owner cancels a pending order only", () => {
    const id = place();
    const other = place();
    expect(cancelOrder(db, A, id)).toEqual({ result: "cancelled" });
    expect(statusOf(id)).toBe("cancelled");
    expect(statusOf(other)).toBe("pending");
  });

  test.each(["confirmed", "cancelled"] as const)("cases 14-15: cannot cancel a %s order", (status) => {
    const id = place();
    db.update(orders).set({ status }).where(eq(orders.id, id)).run();
    expect(cancelOrder(db, A, id)).toEqual({ result: "invalid_transition" });
    expect(statusOf(id)).toBe(status);
  });
});

describe("schema constraints", () => {
  test("deleting an order deletes its items", () => {
    const id = place();
    db.delete(orders).where(eq(orders.id, id)).run();
    expectNoRows();
  });

  test.each([0, 6, 1.5])("database rejects quantity %p", (quantity) => {
    const id = place();
    expect(() => db.update(orderItems).set({ quantity }).where(eq(orderItems.orderId, id)).run()).toThrow();
  });

  test("database rejects an unknown status", () => {
    const id = place();
    expect(() => sqlite.run("UPDATE orders SET status = 'paid' WHERE id = ?", [id])).toThrow();
  });
});