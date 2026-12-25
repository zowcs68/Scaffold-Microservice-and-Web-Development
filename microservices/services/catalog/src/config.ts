import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// ค่า default อ้างจากตำแหน่งไฟล์นี้ จึงไม่ขึ้นกับ working directory
const defaultDatabasePath = fileURLToPath(
  new URL("../data/catalog.sqlite", import.meta.url),
);

export const config = {
  port: Number(process.env.PORT ?? 3101),
  databasePath: process.env.DATABASE_PATH
    ? resolve(process.env.DATABASE_PATH)
    : defaultDatabasePath,
};
