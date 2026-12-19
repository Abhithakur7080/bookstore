import express, { ErrorRequestHandler } from "express";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { serverConfig } from "./config";
import { errorHandler } from "./middlewares/errorHandler";
import connectDB from "./utils/mongo";

// Route imports
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import bookRoutes from "./routes/book.routes";
import categoryRoutes from "./routes/category.routes";
import authorRoutes from "./routes/author.routes";
import cartRoutes from "./routes/cart.routes";
import contactRoutes from "./routes/contact.routes";
import orderRoutes from "./routes/order.routes";
import reviewRoutes from "./routes/review.routes";
import path from "path";
import fs from "fs";
import http from "http";
import mongoose from "mongoose";
import { isStripeConfigured } from "./utils/stripe";
import { isMailConfigured } from "./utils/emailService";
// import Book from "./models/book.model"; // For syncing indexes if needed

class Server {
  private app: express.Application;
  private port: number | string = serverConfig.port;
  private httpServer: http.Server | null = null;
  private isShuttingDown = false;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();

    // Serve frontend only in production
    if (serverConfig.env === "production") {
      this.initializeFrontend();
    }

    this.initializeErrorHandler();
  }

  private initializeMiddlewares() {
    // this.app.use(helmet({ contentSecurityPolicy: true }));
    this.app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "*"],
        // You can extend other directives like:
        // scriptSrc: ["'self'", "https://cdn.jsdelivr.net"],
        // styleSrc: ["'self'", "'unsafe-inline'"],
      },
    },
  })
);

    const allowedOrigins = [
      serverConfig.frontendUrl,
      "http://localhost:4000",
      "http://localhost:5173",
      "http://127.0.0.1:4000",
    ];
    this.app.use(
      cors({
        origin: (origin, callback) => {
          // Allow requests with no origin (e.g., curl, server-to-server, same-origin)
          if (!origin || serverConfig.env !== "production" || allowedOrigins.includes(origin)) {
            callback(null, true);
          } else {
            callback(null, false);
          }
        },
        credentials: true,
      })
    );
    this.app.use(express.json());
    this.app.use(morgan("combined"));
    this.app.use(cookieParser());
  }

  private initializeRoutes() {
    this.app.get("/api/health", (_req, res) => {
      res.status(200).json({
        status: "ok",
        env: serverConfig.env,
        database: serverConfig.mongoDbName,
        stripeConfigured: isStripeConfigured(),
        mailConfigured: isMailConfigured(),
      });
    });

    this.app.use("/api/auth", authRoutes);
    this.app.use("/api/user", userRoutes);
    this.app.use("/api/book", bookRoutes);
    this.app.use("/api/category", categoryRoutes);
    this.app.use("/api/author", authorRoutes);
    this.app.use("/api/cart", cartRoutes);
    this.app.use("/api/contact", contactRoutes);
    this.app.use("/api/order", orderRoutes);
    this.app.use("/api/review", reviewRoutes);
  }

  /**
   * Serve frontend static files in production when client/dist is bundled alongside the server.
   * Skipped cleanly in API-only container deployments (where Nginx serves client/dist).
   */
  private initializeFrontend() {
    const clientDistPath = path.join(__dirname, "../../client/dist");
    if (!fs.existsSync(clientDistPath)) {
      console.info("ℹ️ client/dist not found; running in API-only mode.");
      return;
    }

    this.app.use(express.static(clientDistPath));

    this.app.use((req, res, next) => {
      if (!req.path.startsWith("/api")) {
        res.sendFile(path.join(clientDistPath, "index.html"));
      } else {
        next();
      }
    });
  }

  private initializeErrorHandler() {
    this.app.use(errorHandler as ErrorRequestHandler);
  }

  private registerShutdownHandlers() {
    const shutdown = async (signal: string) => {
      if (this.isShuttingDown) return;
      this.isShuttingDown = true;
      console.info(`🛑 ${signal} received. Starting graceful shutdown...`);

      const forceExitTimer = setTimeout(() => {
        console.error("⚠️ Forced shutdown after timeout.");
        process.exit(1);
      }, 10000);
      forceExitTimer.unref();

      try {
        if (this.httpServer) {
          await new Promise<void>((resolve, reject) => {
            this.httpServer!.close((err) => (err ? reject(err) : resolve()));
          });
          console.info("✅ HTTP server closed.");
        }
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close();
          console.info("✅ MongoDB connection closed.");
        }
        clearTimeout(forceExitTimer);
        process.exit(0);
      } catch (err) {
        console.error("❌ Error during shutdown:", err);
        process.exit(1);
      }
    };

    process.on("SIGTERM", () => void shutdown("SIGTERM"));
    process.on("SIGINT", () => void shutdown("SIGINT"));

    process.on("unhandledRejection", (reason) => {
      console.error("🚨 Unhandled Promise Rejection:", reason);
    });
    process.on("uncaughtException", (err) => {
      console.error("🚨 Uncaught Exception:", err);
      void shutdown("uncaughtException");
    });
  }

  public async start() {
    await connectDB();
    this.registerShutdownHandlers();
    this.httpServer = this.app.listen(this.port, () => {
      console.log(`🌐 Server running on port ${this.port} (${serverConfig.env})`);
    });
  }
}

export default new Server().start();