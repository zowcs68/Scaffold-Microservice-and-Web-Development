import type { Database } from "bun:sqlite";
import { Elysia, t } from "elysia";

export function createApp(sqlite: Database) {
  return new Elysia().get(
    "/health",
    () => {
      // query จะ throw ถ้าฐานข้อมูลใช้งานไม่ได้ และ Elysia จะตอบ error
      sqlite.query("SELECT 1 AS ready").get();
      return {
        status: "ok" as const,
        service: "catalog" as const,
        database: "catalog.sqlite" as const,
      };
    },
    {
      response: t.Object({
        status: t.Literal("ok"),
        service: t.Literal("catalog"),
        database: t.Literal("catalog.sqlite"),
      }),
    },
  );
}
