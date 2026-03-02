/**
 * Interactive Sandbox Tester
 * Run: node src/seeds/testSandbox.js
 *
 * Tests the full flow:
 *   1. Seeds a test user (if needed)
 *   2. Lists available assignments
 *   3. Creates a workspace (schema + tables)
 *   4. Lets you type SQL queries interactively
 *   5. Validates your answer against expectedOutput
 *   6. Cleans up workspace on exit
 */
import "dotenv/config";
import readline from "readline";
import mongoose from "mongoose";
import { User, Assignment, Dataset } from "../models/index.js";
import { createWorkspace, dropWorkspace, resetWorkspace } from "../services/workspaceService.js";
import { executeSQL } from "../services/sqlExecutionService.js";
import { validateResult } from "../services/validationService.js";
import { connectPG } from "../config/postgres.js";

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const ask = (question) =>
    new Promise((resolve) => rl.question(question, resolve));

let testUserId = null;
let currentAssignment = null;

const main = async () => {
    // Connect to both DBs
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");
    await connectPG();
    console.log("✅ PostgreSQL connected\n");

    // Step 1 — Seed a test user
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("STEP 1: Setting up test user");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    let testUser = await User.findOne({ email: "testuser@sandbox.com" });
    if (!testUser) {
        testUser = await User.create({
            email: "testuser@sandbox.com",
            passwordHash: "test123hashed",
            name: "Test User",
            role: "student",
        });
        console.log(`Created test user: ${testUser.name} (${testUser._id})\n`);
    } else {
        console.log(`Found existing test user: ${testUser.name} (${testUser._id})\n`);
    }
    testUserId = testUser._id.toString();

    // Step 2 — List assignments
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("STEP 2: Available Assignments");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    const assignments = await Assignment.find({}).populate("datasetId");
    if (assignments.length === 0) {
        console.log("No assignments found! Run seedQuestions.js first.");
        await cleanup();
        return;
    }

    assignments.forEach((a, i) => {
        console.log(`  [${i + 1}] ${a.title} (${a.difficulty}) — ${a.question}`);
    });

    const choice = await ask("\nSelect assignment number: ");
    const idx = parseInt(choice) - 1;
    if (idx < 0 || idx >= assignments.length) {
        console.log("Invalid choice.");
        await cleanup();
        return;
    }
    currentAssignment = assignments[idx];
    console.log(`\nSelected: "${currentAssignment.title}"\n`);

    // Step 3 — Create workspace
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("STEP 3: Creating workspace & seeding data");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    try {
        await dropWorkspace(testUserId); // clean any previous workspace
    } catch (_) { }

    await createWorkspace(testUserId, currentAssignment.datasetId._id.toString());
    console.log(`Workspace "workspace_${testUserId}" created & seeded!\n`);

    // Show tables that were created
    const dataset = await Dataset.findById(currentAssignment.datasetId._id);
    console.log("📋 Tables in your workspace:");
    for (const table of dataset.tables) {
        const colNames = table.columns.map((c) => c.columnName).join(", ");
        console.log(`  • ${table.tableName} (${colNames}) — ${table.rows.length} rows`);
    }

    // Step 4 — Let's verify by running a SELECT
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("STEP 4: Quick verification — SELECT * from each table");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    for (const table of dataset.tables) {
        const result = await executeSQL(testUserId, `SELECT * FROM ${table.tableName}`);
        console.log(`\n${table.tableName}:`);
        console.table(result.rows);
    }

    // Step 5 — Interactive SQL
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("STEP 5: Interactive SQL Console");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`\n❓ Question: ${currentAssignment.question}`);
    console.log(`   Difficulty: ${currentAssignment.difficulty}`);
    console.log("\nType your SQL query. Commands:");
    console.log("  submit   — validate your last query against expected output");
    console.log("  reset    — reset workspace (re-create tables)");
    console.log("  hint     — show expected output");
    console.log("  exit     — quit\n");

    let lastResult = null;

    while (true) {
        const input = await ask("sql> ");
        const trimmed = input.trim().toLowerCase();

        if (trimmed === "exit") {
            break;
        }

        if (trimmed === "reset") {
            await resetWorkspace(testUserId, currentAssignment.datasetId._id.toString());
            console.log("♻️  Workspace reset!\n");
            continue;
        }

        if (trimmed === "hint") {
            console.log("\nExpected output:");
            console.log(JSON.stringify(currentAssignment.expectedOutput, null, 2));
            console.log();
            continue;
        }

        if (trimmed === "submit") {
            if (!lastResult) {
                console.log("Run a query first, then type 'submit' to validate.\n");
                continue;
            }
            const validation = validateResult(lastResult, currentAssignment.expectedOutput);
            if (validation.isCorrect) {
                console.log(`\n🎉 ${validation.message}\n`);
            } else {
                console.log(`\n❌ ${validation.message}\n`);
            }
            continue;
        }

        // Execute SQL
        try {
            lastResult = await executeSQL(testUserId, input);
            console.log(`\nResult (${lastResult.rowCount} rows):`);
            if (lastResult.rows.length > 0) {
                console.table(lastResult.rows);
            } else {
                console.log("(no rows returned)");
            }
            console.log();
        } catch (error) {
            console.log(`\n⚠️  ${error.message}\n`);
        }
    }

    // Cleanup
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("Cleaning up workspace...");
    await dropWorkspace(testUserId);
    console.log("Workspace dropped. Goodbye! 👋");
    await cleanup();
};

const cleanup = async () => {
    rl.close();
    await mongoose.disconnect();
    process.exit(0);
};

main().catch(async (err) => {
    console.error("Fatal error:", err);
    await cleanup();
});
