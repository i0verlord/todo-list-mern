export function loadConfig(env = process.env) {
  return {
    mongoUri: env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/todo",
    port: Number(env.PORT) || 5000,
    corsOrigins: (env.CORS_ORIGIN ?? "")
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),
  };
}
