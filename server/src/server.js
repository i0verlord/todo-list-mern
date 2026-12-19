import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { connectDb } from "./db.js";

const config = loadConfig();
await connectDb(config.mongoUri);
createApp(config).listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
});
