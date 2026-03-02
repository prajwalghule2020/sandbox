import express from "express";
import cors from "cors";
import routes from "./routes/index.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import hintRoutes from "./routes/hintRoutes.js";
import authRoutes from "./routes/authRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api", routes);
app.use("/api/workspace", workspaceRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/hint", hintRoutes);
app.use("/api/auth", authRoutes);

export default app;
