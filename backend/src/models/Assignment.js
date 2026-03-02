import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        question: {
            type: String,
            required: true,
        },
        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            required: true,
        },
        datasetId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Dataset",
            required: true,
        },
        expectedOutput: {
            type: {
                type: String,
                enum: ["table", "single_value", "column", "count"],
                required: true,
            },
            value: mongoose.Schema.Types.Mixed,
        },
    },
    {
        timestamps: { createdAt: "createdAt", updatedAt: false },
    }
);

const Assignment = mongoose.model("Assignment", assignmentSchema);

export default Assignment;
