import { adminPool } from "../config/postgres.js";
import { seedDataset } from "./seedService.js";

/**
 * Creates a workspace schema for a user and seeds it with a dataset.
 * @param {string} userId - The user's MongoDB _id as string
 * @param {string} datasetId - The dataset's MongoDB _id to seed
 */
export const createWorkspace = async (userId, datasetId) => {
    const schemaName = `workspace_${userId}`;
    const client = await adminPool.connect();

    try {
        // Create the schema
        await client.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);

        // Grant sandbox_user access to this schema
        await client.query(`GRANT USAGE, CREATE ON SCHEMA "${schemaName}" TO sandbox_user`);

        // Set default privileges so sandbox_user can access tables created in this schema
        await client.query(
            `ALTER DEFAULT PRIVILEGES IN SCHEMA "${schemaName}" GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO sandbox_user`
        );

        console.log(`Workspace schema "${schemaName}" created`);

        // Seed the dataset into this workspace
        if (datasetId) {
            await seedDataset(userId, datasetId);
        }
    } finally {
        client.release();
    }
};

/**
 * Drops a user's workspace schema and all its contents.
 * @param {string} userId
 */
export const dropWorkspace = async (userId) => {
    const schemaName = `workspace_${userId}`;
    const client = await adminPool.connect();

    try {
        await client.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
        console.log(`Workspace schema "${schemaName}" dropped`);
    } finally {
        client.release();
    }
};

/**
 * Resets a workspace — drops it, re-creates it, and re-seeds.
 * @param {string} userId
 * @param {string} datasetId
 */
export const resetWorkspace = async (userId, datasetId) => {
    await dropWorkspace(userId);
    await createWorkspace(userId, datasetId);
};
