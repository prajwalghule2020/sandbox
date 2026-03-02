import mongoose from "mongoose";

const userProgressSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    assignmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Assignment",
        required: true,
    },
    sqlQuery: {
        type: String,
        default: "",
    },
    lastAttempt: {
        type: Date,
    },
    isCompleted: {
        type: Boolean,
        default: false,
    },
    attemptCount: {
        type: Number,
        default: 0,
    },
});

const UserProgress = mongoose.model("UserProgress", userProgressSchema);

export default UserProgress;
