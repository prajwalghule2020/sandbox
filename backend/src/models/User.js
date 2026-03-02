import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        role: {
            type: String,
            enum: ["student", "admin"],
            default: "student",
        },
    },
    {
        timestamps: { createdAt: "createdAt", updatedAt: false },
    }
);

const User = mongoose.model("User", userSchema);

export default User;
