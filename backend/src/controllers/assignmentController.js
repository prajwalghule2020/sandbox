import { Assignment } from "../models/index.js";

/**
 * GET /api/assignments
 * Returns all assignments with basic info for the problems list.
 */
export const handleListAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find(
            {},
            { title: 1, difficulty: 1, createdAt: 1 }
        ).sort({ createdAt: 1 });

        res.json({ assignments });
    } catch (error) {
        console.error("List assignments error:", error);
        res.status(500).json({ error: error.message });
    }
};

/**
 * GET /api/assignments/:id
 * Returns a single assignment with populated dataset (table schema + sample data).
 */
export const handleGetAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id).populate("datasetId");

        if (!assignment) {
            return res.status(404).json({ error: "Assignment not found" });
        }

        res.json({ assignment });
    } catch (error) {
        console.error("Get assignment error:", error);
        res.status(500).json({ error: error.message });
    }
};
