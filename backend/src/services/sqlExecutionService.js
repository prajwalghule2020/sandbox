import { sandboxPool } from "../config/postgres.js";

/**
 * Executes a student's raw SQL query within their workspace schema.
 * Uses the sandbox (restricted) connection pool.
 * @param {string} userId
 * @param {string} sqlQuery
 * @returns {{ columns: string[], rows: object[] }}
 */
export const executeSQL = async (userId, sqlQuery) => {
    const schemaName = `workspace_${userId}`;
    const client = await sandboxPool.connect();

    try {
        // Isolate to user's schema
        await client.query(`SET search_path TO "${schemaName}"`);

        // Execute the student's query
        const result = await client.query(sqlQuery);

        return {
            columns: result.fields ? result.fields.map((f) => f.name) : [],
            rows: result.rows || [],
            rowCount: result.rowCount,
        };
    } catch (error) {
        throw new Error(`SQL Execution Error: ${error.message}`);
    } finally {
        // Reset search path and release
        try {
            await client.query(`RESET search_path`);
        } catch (_) {
            // Ignore reset errors
        }
        client.release();
    }
};
