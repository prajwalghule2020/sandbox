import { Router } from "express";
import {
    handleCreateWorkspace,
    handleExecuteSQL,
    handleResetWorkspace,
} from "../controllers/workspaceController.js";

const router = Router();

router.post("/create", handleCreateWorkspace);
router.post("/execute", handleExecuteSQL);
router.post("/reset", handleResetWorkspace);

export default router;
