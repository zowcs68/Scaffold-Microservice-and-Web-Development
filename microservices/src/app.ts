import { Elysia, t } from "elysia";
import { getCatalogProducts } from "./catalog";
import { eq } from "drizzle-orm";
import { db } from "./db/client";
import { products } from "./db/schema";


const ProductSchema = t.Object({
  id: t.String(),
  sku: t.String(),
  name: t.String(),
  priceCents: t.Integer({ minimum: 0 }),
  createdAt: t.String({ format: "date-time" }),
});

const ProductListSchema = t.Object({
  data: t.Array(ProductSchema),
});

const ProductDetailSchema = t.Object({ data: ProductSchema });

const NotFoundSchema = t.Object({
  error: t.Object({
    code: t.Literal("NOT_FOUND"),
    message: t.String(),
  }),
});

const toProduct = (row: typeof products.$inferSelect) => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
});


const CatalogProductSchema = t.Object({
  id: t.String(),
  name: t.String(),
  priceSatang: t.Number({ minimum: 0 }),
  available: t.Boolean(),
});

const CatalogListSchema = t.Object({
  data: t.Array(CatalogProductSchema),
});

const CatalogValidationErrorSchema = t.Object({
  error: t.Object({
    code: t.Literal("VALIDATION_ERROR"),
    message: t.Literal("available must be true or false"),
    details: t.Array(t.Object({
      field: t.Literal("available"),
      reason: t.Literal("invalid_value"),
    })),
  }),
});


const ProductCreateSchema = t.Object({
  sku: t.String({ minLength: 1 }),
  name: t.String({ minLength: 1 }),
  priceCents: t.Integer({ minimum: 0 }),
});

// ส่งมาแค่ field ที่ต้องการแก้ แต่ต้องมีอย่างน้อย 1 field
const ProductUpdateSchema = t.Partial(ProductCreateSchema, { minProperties: 1 });

const ConflictSchema = t.Object({
  error: t.Object({
    code: t.Literal("SKU_CONFLICT"),
    message: t.String(),
  }),
});

const DeletedSchema = t.Object({ data: t.Object({ id: t.String() }) });

const isUniqueError = (e: unknown): boolean => {
  if (!(e instanceof Error)) return false;
  if (e.message.includes("UNIQUE constraint failed")) return true;
  return e.cause ? isUniqueError(e.cause) : false;
};
// Health route confirms that this app responds.
export const app = new Elysia().get(
  "/health",
  () => ({ status: "ok" as const }),
  {
    response: t.Object({ status: t.Literal("ok") }),
  },
).get(
  "/api/v1/catalog/products",
  ({ query, set }) => {
    const value = query.available;
    if (value !== undefined && value !== "true" && value !== "false") {
      set.status = 422;
      return {
        error: {
          code: "VALIDATION_ERROR",
          message: "available must be true or false",
          details: [{ field: "available", reason: "invalid_value" }],
        },
      };
    }

    const available =
      value === undefined ? undefined : value === "true"; // ล็กค่าของ query string เป็น boolean หรือ undefined
    return { data: getCatalogProducts(available) };
  },
  {
    query: t.Object({ available: t.Optional(t.String()) }),
    response: {
      200: CatalogListSchema,
      422: CatalogValidationErrorSchema,
    },
  },
)
  // GET /api/v1/products?limit=20&offset=0
  .get(
    "/api/v1/products",
    ({ query }) => {
      const rows = db
        .select()
        .from(products)
        .limit(query.limit ?? 20)
        .offset(query.offset ?? 0)
        .all();
      return { data: rows.map(toProduct) };
    },
    {
      query: t.Object({
        limit: t.Optional(t.Numeric({ minimum: 1, maximum: 100 })),
        offset: t.Optional(t.Numeric({ minimum: 0 })),
      }),
      response: { 200: ProductListSchema },
    },
  )

  // GET /api/v1/products/:id
  .get(
    "/api/v1/products/:id",
    ({ params, set }) => {
      const row = db
        .select()
        .from(products)
        .where(eq(products.id, params.id))
        .get();

      if (!row) {
        set.status = 404;
        return {
          error: { code: "NOT_FOUND" as const, message: "product not found" },
        };
      }
      return { data: toProduct(row) };
    },
    {
      params: t.Object({ id: t.String() }),
      response: { 200: ProductDetailSchema, 404: NotFoundSchema },
    },
  )
  // POST /api/v1/products
  .post(
    "/api/v1/products",
    ({ body, set }) => {
      try {
        const row = db
          .insert(products)
          .values({ id: crypto.randomUUID(), ...body, createdAt: new Date() })
          .returning()
          .get();
        set.status = 201;
        return { data: toProduct(row) };
      } catch (e) {
        if (isUniqueError(e)) {
          set.status = 409;
          return {
            error: { code: "SKU_CONFLICT" as const, message: "sku already exists" },
          };
        }
        throw e;
      }
    },
    {
      body: ProductCreateSchema,
      response: { 201: ProductDetailSchema, 409: ConflictSchema },
    },
  )

  // PATCH /api/v1/products/:id
  .patch(
    "/api/v1/products/:id",
    ({ params, body, set }) => {
      try {
        const row = db
          .update(products)
          .set(body)
          .where(eq(products.id, params.id))
          .returning()
          .get();

        if (!row) {
          set.status = 404;
          return {
            error: { code: "NOT_FOUND" as const, message: "product not found" },
          };
        }
        return { data: toProduct(row) };
      } catch (e) {
        if (isUniqueError(e)) {
          set.status = 409;
          return {
            error: { code: "SKU_CONFLICT" as const, message: "sku already exists" },
          };
        }
        throw e;
      }
    },
    {
      params: t.Object({ id: t.String() }),
      body: ProductUpdateSchema,
      response: { 200: ProductDetailSchema, 404: NotFoundSchema, 409: ConflictSchema },
    },
  )

  // DELETE /api/v1/products/:id
  .delete(
    "/api/v1/products/:id",
    ({ params, set }) => {
      const row = db
        .delete(products)
        .where(eq(products.id, params.id))
        .returning({ id: products.id })
        .get();

      if (!row) {
        set.status = 404;
        return {
          error: { code: "NOT_FOUND" as const, message: "product not found" },
        };
      }
      return { data: row };
    },
    {
      params: t.Object({ id: t.String() }),
      response: { 200: DeletedSchema, 404: NotFoundSchema },
    },
  )
