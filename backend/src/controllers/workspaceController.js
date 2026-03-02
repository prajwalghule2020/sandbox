import mongoose from "mongoose";
import {
    createWorkspace,
    dropWorkspace,
    resetWorkspace,
} from "../services/workspaceService.js";
import { executeSQL } from "../services/sqlExecutionService.js";
import { validateResult } from "../services/validationService.js";
import { Assignment, UserProgress } from "../models/index.js";

/**
 * POST /api/workspace/create
 * Body: { userId, assignmentId }
 */
export const handleCreateWorkspace = async (req, res) => {
    try {
        const { userId, assignmentId } = req.body;

        if (!userId || !assignmentId) {
            return res.status(400).json({ error: "userId and assignmentId are required" });
        }

        // Get the assignment to find the linked dataset
        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ error: "Assignment not found" });
        }

        await resetWorkspace(userId, assignment.datasetId.toString());

        res.json({
            message: "Workspace created and dataset seeded",
            schema: `workspace_${userId}`,
        });
    } catch (error) {
        console.error("Create workspace error:", error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * POST /api/workspace/execute
 * Body: { userId, sqlQuery, assignmentId? }
 */
export const handleExecuteSQL = async (req, res) => {
    try {
        const { userId, sqlQuery, assignmentId } = req.body;

        if (!userId || !sqlQuery) {
            return res.status(400).json({ error: "userId and sqlQuery are required" });
        }

        // Execute the student's SQL
        const result = await executeSQL(userId, sqlQuery);

        let validation = null;

        // If assignmentId is provided, validate against expected output
        if (assignmentId) {
            const assignment = await Assignment.findById(assignmentId);
            if (assignment && assignment.expectedOutput) {
                validation = validateResult(result, assignment.expectedOutput);

                // Update user progress (only if userId is a valid ObjectId)
                if (mongoose.Types.ObjectId.isValid(userId)) {
                    await UserProgress.findOneAndUpdate(
                        { userId, assignmentId },
                        {
                            $set: {
                                sqlQuery,
                                lastAttempt: new Date(),
                                isCompleted: validation.isCorrect,
                            },
                            $inc: { attemptCount: 1 },
                        },
                        { upsert: true, new: true }
                    );
                }
            }
        }

        res.json({
            result,
            validation,
        });
    } catch (error) {
        console.error("Execute SQL error:", error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * POST /api/workspace/reset
 * Body: { userId, assignmentId }
 */
export const handleResetWorkspace = async (req, res) => {
    try {
        const { userId, assignmentId } = req.body;

        if (!userId || !assignmentId) {
            return res.status(400).json({ error: "userId and assignmentId are required" });
        }

        const assignment = await Assignment.findById(assignmentId);
        if (!assignment) {
            return res.status(404).json({ error: "Assignment not found" });
        }

        await resetWorkspace(userId, assignment.datasetId.toString());

        res.json({
            message: "Workspace reset and dataset re-seeded",
            schema: `workspace_${userId}`,
        });
    } catch (error) {
        console.error("Reset workspace error:", error);
        res.status(500).json({ error: error.message });
    }
};
