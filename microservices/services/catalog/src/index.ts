import { createApp } from "./app";
import { config } from "./config";
import { sqlite } from "./db/client";

createApp(sqlite).listen(config.port);

console.log(`Catalog Service: http://localhost:${config.port}/health`);
