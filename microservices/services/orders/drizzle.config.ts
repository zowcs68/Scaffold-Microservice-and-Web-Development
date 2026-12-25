import { defineConfig } from "drizzle-kit";
import { config } from "./src/config";

// path ของ schema/out อ้างจาก working directory microservices/
export default defineConfig({
  dialect: "sqlite",
  schema: "./services/orders/src/db/schema.ts",
  out: "./services/orders/drizzle",
  dbCredentials: { url: config.databasePath },
});
