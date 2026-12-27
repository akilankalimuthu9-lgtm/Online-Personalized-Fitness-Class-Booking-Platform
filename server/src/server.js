
import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import mongoose from "mongoose";

import authRoutes from "./routes/authRoutes.js";
import trainerRoutes from "./routes/trainerRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

const app = express();

// Security and middleware
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "style-src": ["'self'", "'unsafe-inline'"],
      },
    },
  })
);

app.use(
  cors({
    origin:
      process.env.CLIENT_URL?.split(",") ||
      "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

// API rate limiting
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
  })
);

// Backend homepage
app.get("/", (_req, res) => {
  res.status(200).type("html").send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>FitBook | Backend Server</title>

      <style>
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          min-height: 100vh;
          font-family: Arial, sans-serif;
          background: linear-gradient(135deg, #101827, #1d4ed8);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          color: #1f2937;
        }

        .container {
          background: white;
          width: 100%;
          max-width: 650px;
          padding: 40px 30px;
          border-radius: 18px;
          text-align: center;
          box-shadow: 0 15px 45px rgba(0,0,0,0.25);
        }

        .logo {
          font-size: 38px;
          font-weight: bold;
          color: #2563eb;
          margin-bottom: 10px;
        }

        h1 {
          font-size: 27px;
          margin-bottom: 12px;
        }

        .status {
          display: inline-block;
          background: #dcfce7;
          color: #15803d;
          padding: 10px 18px;
          border-radius: 30px;
          font-weight: bold;
          margin: 15px 0;
        }

        p {
          color: #64748b;
          line-height: 1.7;
        }

        .features {
          background: #f1f5f9;
          border-radius: 12px;
          padding: 20px;
          margin: 25px 0;
          text-align: left;
        }

        .features p {
          color: #334155;
          margin: 10px 0;
        }

        .button {
          display: inline-block;
          background: #2563eb;
          color: white;
          text-decoration: none;
          padding: 13px 22px;
          border-radius: 8px;
          margin: 8px;
          font-weight: bold;
        }

        .button:hover {
          background: #1d4ed8;
        }

        footer {
          margin-top: 25px;
          font-size: 13px;
          color: #94a3b8;
        }
      </style>
    </head>

    <body>
      <div class="container">

        <div class="logo">FitBook</div>

        <h1>Backend API Server</h1>

        <div class="status">
          ● Server Running Successfully
        </div>

        <p>
          Welcome to the Online Personalized Fitness
          Class Booking Platform.
        </p>

        <div class="features">
          <p>✓ Node.js and Express.js Backend</p>
          <p>✓ MongoDB Database Connection</p>
          <p>✓ User Authentication</p>
          <p>✓ Trainer Profile Management</p>
          <p>✓ Fitness Class Management</p>
          <p>✓ Class Booking Management</p>
          <p>✓ REST API Services</p>
        </div>

        <a class="button" href="/api/health">
          Check API Health
        </a>

        <a
          class="button"
          href="https://fitbook-online-booking-2026.netlify.app"
        >
          Open FitBook Website
        </a>

        <footer>
          © 2026 FitBook. All Rights Reserved.
        </footer>

      </div>
    </body>
    </html>
  `);
});

// API health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "FitBook API",
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/trainers", trainerRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/recommendations", recommendationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/notifications", notificationRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "API route not found",
  });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err.message || "Server error",
  });
});

// Start server after MongoDB connection
const port = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected successfully");

    app.listen(port, () => {
      console.log(`FitBook API running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
