import "dotenv/config";
import app from "./app.js";
import connectDB from "./config/db.js";
import { connectPG } from "./config/postgres.js";
import { User, Dataset, Assignment, UserProgress } from "./models/index.js";

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and PostgreSQL, then start server
const start = async () => {
    // MongoDB
    await connectDB();
    await User.createCollection();
    await Dataset.createCollection();
    await Assignment.createCollection();
    await UserProgress.createCollection();
    console.log("All MongoDB collections initialized");

    // PostgreSQL
    await connectPG();

    // Start Express
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
};

start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
