/**
 * Seed script — inserts sample datasets and assignments into MongoDB.
 * Run: node src/seeds/seedQuestions.js
 */
import "dotenv/config";
import mongoose from "mongoose";
import { Dataset, Assignment } from "../models/index.js";

const MONGO_URI = process.env.MONGO_URI;

const sampleQuestions = [
    {
        title: "Find High Salary Employees",
        description: "Easy",
        question: "List all employees earning more than 50,000",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "salary", dataType: "INTEGER" },
                    { columnName: "department", dataType: "TEXT" },
                ],
                rows: [
                    { id: 1, name: "Alice", salary: 45000, department: "HR" },
                    { id: 2, name: "Bob", salary: 60000, department: "Engineering" },
                    { id: 3, name: "Charlie", salary: 75000, department: "Engineering" },
                    { id: 4, name: "Diana", salary: 48000, department: "Sales" },
                ],
            },
        ],
        expectedOutput: {
            type: "table",
            value: [
                { id: 2, name: "Bob", salary: 60000, department: "Engineering" },
                { id: 3, name: "Charlie", salary: 75000, department: "Engineering" },
            ],
        },
        difficulty: "easy",
    },
    {
        title: "Department-wise Employee Count",
        description: "Medium",
        question: "Find the number of employees in each department",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "department", dataType: "TEXT" },
                ],
                rows: [
                    { id: 1, name: "Alice", department: "HR" },
                    { id: 2, name: "Bob", department: "Engineering" },
                    { id: 3, name: "Charlie", department: "Engineering" },
                    { id: 4, name: "Diana", department: "Sales" },
                    { id: 5, name: "Eve", department: "Sales" },
                ],
            },
        ],
        expectedOutput: {
            type: "table",
            value: [
                { department: "HR", count: 1 },
                { department: "Engineering", count: 2 },
                { department: "Sales", count: 2 },
            ],
        },
        difficulty: "medium",
    },
    {
        title: "Total Order Value per Customer",
        description: "Medium",
        question: "Find total order value for each customer",
        sampleTables: [
            {
                tableName: "customers",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                ],
                rows: [
                    { id: 1, name: "Aman" },
                    { id: 2, name: "Saurabh" },
                ],
            },
            {
                tableName: "orders",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "customer_id", dataType: "INTEGER" },
                    { columnName: "amount", dataType: "REAL" },
                ],
                rows: [
                    { id: 1, customer_id: 1, amount: 1200.5 },
                    { id: 2, customer_id: 1, amount: 800.0 },
                    { id: 3, customer_id: 2, amount: 1500.0 },
                ],
            },
        ],
        expectedOutput: {
            type: "table",
            value: [
                { name: "Aman", total_amount: 2000.5 },
                { name: "Saurabh", total_amount: 1500.0 },
            ],
        },
        difficulty: "medium",
    },
    {
        title: "Highest Paid Employee",
        description: "Hard",
        question: "Find the employee(s) with the highest salary",
        sampleTables: [
            {
                tableName: "employees",
                columns: [
                    { columnName: "id", dataType: "INTEGER" },
                    { columnName: "name", dataType: "TEXT" },
                    { columnName: "salary", dataType: "INTEGER" },
                ],
                rows: [
                    { id: 1, name: "Alice", salary: 70000 },
                    { id: 2, name: "Bob", salary: 85000 },
                    { id: 3, name: "Charlie", salary: 85000 },
                ],
            },
        ],
        expectedOutput: {
            type: "table",
            value: [
                { id: 2, name: "Bob", salary: 85000 },
                { id: 3, name: "Charlie", salary: 85000 },
            ],
        },
        difficulty: "hard",
    },
];

const seed = async () => {
    try {
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoDB");

        // Clear existing data
        await Dataset.deleteMany({});
        await Assignment.deleteMany({});
        console.log("Cleared existing datasets and assignments");

        for (const q of sampleQuestions) {
            // 1. Create Dataset from sampleTables
            const dataset = await Dataset.create({
                name: `${q.title} Dataset`,
                description: `Dataset for assignment: ${q.title}`,
                tables: q.sampleTables,
            });

            console.log(`Created dataset: "${dataset.name}" (${dataset._id})`);

            // 2. Create Assignment referencing the dataset
            const assignment = await Assignment.create({
                title: q.title,
                description: q.description,
                question: q.question,
                difficulty: q.difficulty,
                datasetId: dataset._id,
                expectedOutput: q.expectedOutput,
            });

            console.log(`Created assignment: "${assignment.title}" (${assignment._id})`);
        }

        console.log("\n✅ Seeding complete! Inserted 4 datasets + 4 assignments.");
    } catch (error) {
        console.error("Seeding error:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB");
    }
};

seed();
