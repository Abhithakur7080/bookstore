import path from "path";
import dotenv from "dotenv";

// Load environment variables strictly from server/.env.
// Real environment variables (e.g., Render/Docker/CI) always take precedence (override: false).
dotenv.config({
  path: path.resolve(__dirname, "../../.env"),
  override: false,
});

const serverConfig = {
  port: Number(process.env.PORT) || 5000,
  env: process.env.NODE_ENV || "development",
  mongoUri: (process.env.MONGO_URI || "mongodb://127.0.0.1:27017").trim(),
  mongoDbName: (process.env.MONGO_DB_NAME || "bookstore").trim(),
  jwtSecret: process.env.JWT_SECRET || "dev_jwt_secret_change_me",
  jwtExpiration: process.env.JWT_EXPIRATION || "1h",
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || "dev_jwt_refresh_secret_change_me",
  jwtRefreshExpiration: process.env.JWT_REFRESH_EXPIRATION || "30d",
  frontendUrl: (process.env.FRONTEND_URL || "http://localhost:4000").replace(/\/+$/, ""),
  stripeSecretKey: (process.env.STRIPE_SECRET_KEY || "").trim(),
  mailHost: (process.env.MAIL_HOST || "smtp.gmail.com").trim(),
  mailPort: Number(process.env.MAIL_PORT) || 465,
  mailUser: (process.env.MAIL_USER || "").trim(),
  mailPass: (process.env.MAIL_PASS || "").trim(),
};

if (serverConfig.env === "production") {
  const missing: string[] = [];
  if (!process.env.MONGO_URI) missing.push("MONGO_URI");
  if (!process.env.JWT_SECRET) missing.push("JWT_SECRET");
  if (!process.env.JWT_REFRESH_SECRET) missing.push("JWT_REFRESH_SECRET");
  if (missing.length > 0) {
    console.warn(`⚠️ Missing recommended production env vars: ${missing.join(", ")}`);
  }
}

export { serverConfig };
