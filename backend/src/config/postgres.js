import pg from "pg";

const { Pool } = pg;

// Admin pool — for DDL operations (CREATE/DROP SCHEMA, GRANT, etc.)
const adminPool = new Pool({
    connectionString: process.env.PG_ADMIN_URI,
});

// Sandbox pool — for executing student SQL under restricted role
const sandboxPool = new Pool({
    connectionString: process.env.PG_SANDBOX_URI,
});

const connectPG = async () => {
    try {
        const client = await adminPool.connect();
        console.log("PostgreSQL Admin Connected");
        client.release();

        const sandboxClient = await sandboxPool.connect();
        console.log("PostgreSQL Sandbox Connected");
        sandboxClient.release();
    } catch (error) {
        console.error(`PostgreSQL Connection Error: ${error.message}`);
        process.exit(1);
    }
};

export { adminPool, sandboxPool, connectPG };
