import "dotenv/config";
import express from "express";
import cors from "cors";
import multer from "multer";
import connectDB from "./config/db.js";
import "./config/cloudinary.js";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("Origin is not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/", (_req, res) => res.json({ status: "ok", service: "Mini Social API" }));
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

app.use((req, res) => res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` }));

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.code === "LIMIT_FILE_SIZE" ? "Image must be 3 MB or smaller" : err.message });
  }
  if (err?.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(err.errors)[0]?.message || "Validation failed" });
  }
  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "Field";
    return res.status(400).json({ message: `${field} already exists` });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

await connectDB();
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server listening on port ${port}`));
