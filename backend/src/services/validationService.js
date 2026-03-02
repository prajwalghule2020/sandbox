/**
 * Validates a query result against the expected output of an assignment.
 * @param {{ columns: string[], rows: object[], rowCount: number }} queryResult
 * @param {{ type: string, value: any }} expectedOutput
 * @returns {{ isCorrect: boolean, message: string }}
 */
export const validateResult = (queryResult, expectedOutput) => {
    const { type, value } = expectedOutput;

    switch (type) {
        case "count":
            return validateCount(queryResult, value);

        case "single_value":
            return validateSingleValue(queryResult, value);

        case "column":
            return validateColumn(queryResult, value);

        case "table":
            return validateTable(queryResult, value);

        default:
            return { isCorrect: false, message: `Unknown expected output type: ${type}` };
    }
};

/**
 * Validates row count.
 */
const validateCount = (result, expectedCount) => {
    const actualCount = result.rows.length;
    return {
        isCorrect: actualCount === expectedCount,
        message:
            actualCount === expectedCount
                ? "Correct! Row count matches."
                : `Expected ${expectedCount} rows, got ${actualCount}.`,
    };
};

/**
 * Validates a single value (first cell of first row).
 */
const validateSingleValue = (result, expectedValue) => {
    if (!result.rows.length || !result.columns.length) {
        return { isCorrect: false, message: "Query returned no results." };
    }

    const actualValue = result.rows[0][result.columns[0]];
    const isCorrect = String(actualValue) === String(expectedValue);

    return {
        isCorrect,
        message: isCorrect
            ? "Correct! Value matches."
            : `Expected "${expectedValue}", got "${actualValue}".`,
    };
};

/**
 * Validates a single column of values.
 */
const validateColumn = (result, expectedValues) => {
    if (!result.columns.length) {
        return { isCorrect: false, message: "Query returned no columns." };
    }

    const colName = result.columns[0];
    const actualValues = result.rows.map((r) => String(r[colName])).sort();
    const expected = expectedValues.map(String).sort();

    const isCorrect =
        actualValues.length === expected.length &&
        actualValues.every((v, i) => v === expected[i]);

    return {
        isCorrect,
        message: isCorrect
            ? "Correct! Column values match."
            : "Column values do not match the expected output.",
    };
};

/**
 * Validates full table output (flexible).
 *
 * Strategy:
 *  1. Row counts must match.
 *  2. For each expected row, check that the actual result set contains a
 *     matching row where ALL expected values appear somewhere in that row's
 *     values — regardless of column names, column order, or extra columns.
 *  3. Each actual row can only match one expected row (1-to-1 matching).
 */
const validateTable = (result, expectedRows) => {
    if (result.rows.length !== expectedRows.length) {
        return {
            isCorrect: false,
            message: `Expected ${expectedRows.length} rows, got ${result.rows.length}.`,
        };
    }

    // Convert a row object to a Set of stringified values
    const toValueSet = (row) => Object.values(row).map((v) => String(v));

    // Check if actualValues contains all expectedValues
    const rowContainsAll = (actualValues, expectedValues) => {
        // Build a frequency map of actual values
        const freqMap = {};
        for (const v of actualValues) {
            freqMap[v] = (freqMap[v] || 0) + 1;
        }

        // Check every expected value is present
        for (const v of expectedValues) {
            if (!freqMap[v] || freqMap[v] <= 0) return false;
            freqMap[v]--;
        }
        return true;
    };

    const usedActualIndices = new Set();

    for (const expectedRow of expectedRows) {
        const expectedValues = toValueSet(expectedRow);
        let foundMatch = false;

        for (let i = 0; i < result.rows.length; i++) {
            if (usedActualIndices.has(i)) continue;

            const actualValues = toValueSet(result.rows[i]);

            if (rowContainsAll(actualValues, expectedValues)) {
                usedActualIndices.add(i);
                foundMatch = true;
                break;
            }
        }

        if (!foundMatch) {
            return {
                isCorrect: false,
                message: "Table output does not match the expected result.",
            };
        }
    }

    return {
        isCorrect: true,
        message: "Correct! Table output matches.",
    };
};
