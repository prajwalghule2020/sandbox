import mongoose from "mongoose";

const columnSchema = new mongoose.Schema(
    {
        columnName: { type: String, required: true },
        dataType: { type: String, required: true }, // "INTEGER", "TEXT", "REAL", etc.
    },
    { _id: false }
);

const tableSchema = new mongoose.Schema(
    {
        tableName: { type: String, required: true },
        columns: [columnSchema],
        rows: [mongoose.Schema.Types.Mixed],
    },
    { _id: false }
);

const datasetSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        tables: [tableSchema],
    },
    {
        timestamps: { createdAt: "createdAt", updatedAt: false },
    }
);

const Dataset = mongoose.model("Dataset", datasetSchema);

export default Dataset;
