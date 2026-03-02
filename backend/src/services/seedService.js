import { adminPool } from "../config/postgres.js";
import { Dataset } from "../models/index.js";

/**
 * Fetches a dataset from MongoDB and seeds it into a user's workspace schema.
 * @param {string} userId
 * @param {string} datasetId
 */
export const seedDataset = async (userId, datasetId) => {
    const schemaName = `workspace_${userId}`;

    // Fetch dataset from MongoDB
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
        throw new Error(`Dataset not found: ${datasetId}`);
    }

    const client = await adminPool.connect();

    try {
        // Set search path to the user's schema
        await client.query(`SET search_path TO "${schemaName}"`);

        for (const table of dataset.tables) {
            // Generate CREATE TABLE statement
            const columnDefs = table.columns
                .map((col) => `"${col.columnName}" ${col.dataType}`)
                .join(", ");

            await client.query(
                `CREATE TABLE IF NOT EXISTS "${table.tableName}" (${columnDefs})`
            );

            // Generate and execute INSERT statements
            if (table.rows && table.rows.length > 0) {
                const columnNames = table.columns
                    .map((col) => `"${col.columnName}"`)
                    .join(", ");

                for (const row of table.rows) {
                    const values = table.columns.map((col) => row[col.columnName]);
                    const placeholders = values.map((_, i) => `$${i + 1}`).join(", ");

                    await client.query(
                        `INSERT INTO "${table.tableName}" (${columnNames}) VALUES (${placeholders})`,
                        values
                    );
                }
            }

            console.log(
                `Seeded table "${schemaName}"."${table.tableName}" with ${table.rows?.length || 0} rows`
            );
        }
    } finally {
        // Reset search path
        await client.query(`RESET search_path`);
        client.release();
    }
};
