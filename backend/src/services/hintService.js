import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Generates a hint for an SQL assignment using OpenAI.
 * @param {{ title: string, question: string, tables: Array }} assignment
 * @param {string} currentQuery - The user's current SQL attempt (may be empty)
 * @returns {Promise<string>} The hint text
 */
export const generateHint = async (assignment, currentQuery) => {
    const tableDescriptions = assignment.datasetId.tables
        .map((t) => {
            const cols = t.columns.map((c) => `${c.columnName} (${c.dataType})`).join(", ");
            return `Table "${t.tableName}": columns [${cols}]`;
        })
        .join("\n");

    const hasCode = currentQuery?.trim() && !currentQuery.trim().startsWith("-- Write your SQL");

    let situationBlock;
    if (hasCode) {
        situationBlock = `The student has written this SQL so far:
\`\`\`sql
${currentQuery.trim()}
\`\`\`

Analyze their specific query. Tell them what they got right, then gently point out what's missing or needs fixing. Be specific to THEIR code — reference their actual column names, clauses, etc.`;
    } else {
        situationBlock = `The student hasn't started writing yet. Give them a warm, encouraging nudge to get started. Suggest which clause to begin with (SELECT, FROM, etc.) and which table/columns to look at first. Don't give the full answer.`;
    }

    const prompt = `You are a friendly, encouraging SQL tutor helping a student one-on-one. Use a warm conversational tone — like a helpful friend, not a textbook.

**Problem:** ${assignment.question}

**Available Tables:**
${tableDescriptions}

${situationBlock}

Rules:
- Be friendly and encouraging (use phrases like "Nice start!", "You're on the right track!", "Almost there!")
- NEVER reveal the complete solution
- Keep it 2-3 sentences
- If they have code, make your hint SPECIFIC to what they wrote — don't give generic advice
- If they don't have code, give a gentle starting point
- Each hint should feel unique and personal`;

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 200,
        temperature: 0.9,
    });

    return response.choices[0].message.content;
};
