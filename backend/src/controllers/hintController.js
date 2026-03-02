import { Assignment } from "../models/index.js";
import { generateHint } from "../services/hintService.js";

/**
 * POST /api/hint
 * Body: { assignmentId, currentQuery? }
 */
export const handleGetHint = async (req, res) => {
    try {
        const { assignmentId, currentQuery } = req.body;

        if (!assignmentId) {
            return res.status(400).json({ error: "assignmentId is required" });
        }

        const assignment = await Assignment.findById(assignmentId).populate("datasetId");

        if (!assignment) {
            return res.status(404).json({ error: "Assignment not found" });
        }

        const hint = await generateHint(assignment, currentQuery || "");

        res.json({ hint });
    } catch (error) {
        console.error("Hint error:", error);
        res.status(500).json({ error: "Failed to generate hint" });
    }
};
