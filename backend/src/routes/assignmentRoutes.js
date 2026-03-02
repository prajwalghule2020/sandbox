import { Router } from "express";
import {
    handleListAssignments,
    handleGetAssignment,
} from "../controllers/assignmentController.js";

const router = Router();

router.get("/", handleListAssignments);
router.get("/:id", handleGetAssignment);

export default router;
