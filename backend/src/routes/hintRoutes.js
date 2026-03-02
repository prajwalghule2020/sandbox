import express from "express";
import { handleGetHint } from "../controllers/hintController.js";

const router = express.Router();

router.post("/", handleGetHint);

export default router;
