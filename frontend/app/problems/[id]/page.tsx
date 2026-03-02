"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import Editor from "@monaco-editor/react";
import {
    Code2,
    Maximize2,
    Minimize2,
    FileText,
    Play,
    Send,
    ChevronRight,
    Lightbulb,
    X,
} from "lucide-react";
import { useHeaderActions } from "@/components/header/HeaderActionsContext";
import styles from "./Attempt.module.scss";

const API_BASE = "http://localhost:5000/api";

interface Column {
    columnName: string;
    dataType: string;
}

interface Table {
    tableName: string;
    columns: Column[];
    rows: Record<string, unknown>[];
}

interface Dataset {
    _id: string;
    name: string;
    tables: Table[];
}

interface Assignment {
    _id: string;
    title: string;
    description: string;
    question: string;
    difficulty: "easy" | "medium" | "hard";
    datasetId: Dataset;
}

interface ExecuteResult {
    result: {
        rows: Record<string, unknown>[];
        columns: string[];
        rowCount: number;
    };
    validation?: {
        isCorrect: boolean;
        message: string;
    } | null;
}

export default function AttemptPage() {
    const params = useParams();
    const assignmentId = params.id as string;
    const { setActions } = useHeaderActions();

    const [assignment, setAssignment] = useState<Assignment | null>(null);
    const [loading, setLoading] = useState(true);
    const [userId, setUserId] = useState<string | null>(null);
    const [maximized, setMaximized] = useState(false);
    const [sqlCode, setSqlCode] = useState("-- Write your SQL query here\n");
    const [resultTab, setResultTab] = useState<"testcase" | "result">("result");
    const [executing, setExecuting] = useState(false);
    const [executeResult, setExecuteResult] = useState<ExecuteResult | null>(
        null
    );
    const [executeError, setExecuteError] = useState<string | null>(null);
    const [workspaceReady, setWorkspaceReady] = useState(false);
    const [hintOpen, setHintOpen] = useState(false);
    const [hintText, setHintText] = useState<string | null>(null);
    const [hintLoading, setHintLoading] = useState(false);

    const editorRef = useRef<unknown>(null);
    const sqlCodeRef = useRef(sqlCode);

    // Keep ref in sync
    useEffect(() => {
        sqlCodeRef.current = sqlCode;
    }, [sqlCode]);

    useEffect(() => {
        const userData = localStorage.getItem("user");
        if (userData) {
            try {
                const user = JSON.parse(userData);
                if (user && user._id) {
                    setUserId(user._id);
                }
            } catch (e) {
                console.error("Failed to parse user data", e);
            }
        }
    }, []);

    // Fetch assignment data
    useEffect(() => {
        const fetchAssignment = async () => {
            try {
                const res = await fetch(`${API_BASE}/assignments/${assignmentId}`);
                if (!res.ok) throw new Error("Failed to fetch assignment");
                const data = await res.json();
                setAssignment(data.assignment);
            } catch (err) {
                console.error("Fetch assignment error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchAssignment();
    }, [assignmentId]);

    // Create workspace on mount
    useEffect(() => {
        const createWorkspace = async () => {
            if (!userId) return;
            try {
                await fetch(`${API_BASE}/workspace/create`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        userId: userId,
                        assignmentId,
                    }),
                });
                setWorkspaceReady(true);
            } catch (err) {
                console.error("Create workspace error:", err);
            }
        };

        if (assignmentId && userId) {
            createWorkspace();
        }
    }, [assignmentId, userId]);

    const handleEditorDidMount = useCallback((editor: unknown) => {
        editorRef.current = editor;
    }, []);

    const handleRun = useCallback(async () => {
        setExecuting(true);
        setExecuteError(null);
        setExecuteResult(null);
        setResultTab("result");

        try {
            const res = await fetch(`${API_BASE}/workspace/execute`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: userId,
                    sqlQuery: sqlCodeRef.current,
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || "Execution failed");
            }

            const data = await res.json();
            setExecuteResult(data);
        } catch (err) {
            setExecuteError(
                err instanceof Error ? err.message : "Execution failed"
            );
        } finally {
            setExecuting(false);
        }
    }, [userId]);

    const handleSubmit = useCallback(async () => {
        setExecuting(true);
        setExecuteError(null);
        setExecuteResult(null);
        setResultTab("result");

        try {
            const res = await fetch(`${API_BASE}/workspace/execute`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userId: userId,
                    sqlQuery: sqlCodeRef.current,
                    assignmentId,
                }),
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.error || "Submission failed");
            }

            const data = await res.json();
            setExecuteResult(data);
        } catch (err) {
            setExecuteError(
                err instanceof Error ? err.message : "Submission failed"
            );
        } finally {
            setExecuting(false);
        }
    }, [assignmentId, userId]);

    const handleGetHint = useCallback(async () => {
        setHintOpen(true);
        setHintLoading(true);
        setHintText(null);

        try {
            const res = await fetch(`${API_BASE}/hint`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    assignmentId,
                    currentQuery: sqlCodeRef.current,
                }),
            });

            if (!res.ok) throw new Error("Failed to get hint");
            const data = await res.json();
            setHintText(data.hint);
        } catch {
            setHintText("Unable to generate hint. Please try again.");
        } finally {
            setHintLoading(false);
        }
    }, [assignmentId]);

    // Inject Hint/Run/Submit buttons into the header
    useEffect(() => {
        setActions(
            <>
                <button
                    className={styles["attempt__header-btn"]}
                    onClick={handleRun}
                    disabled={executing || !workspaceReady}
                    title="Run"
                >
                    <Play size={16} />
                    <span>Run</span>
                </button>
                <button
                    className={`${styles["attempt__header-btn"]} ${styles["attempt__header-btn--submit"]}`}
                    onClick={handleSubmit}
                    disabled={executing || !workspaceReady}
                    title="Submit"
                >
                    <Send size={16} />
                    <span>Submit</span>
                </button>
                <button
                    className={styles["attempt__header-btn"]}
                    onClick={handleGetHint}
                    disabled={hintLoading}
                    title="Get Hint"
                >
                    <Lightbulb size={16} />
                    <span>Hint</span>
                </button>
            </>
        );

        // Clean up on unmount
        return () => setActions(null);
    }, [setActions, handleRun, handleSubmit, handleGetHint, executing, workspaceReady, hintLoading]);

    if (loading) {
        return <div className={styles.attempt__loading}>Loading problem…</div>;
    }

    if (!assignment) {
        return <div className={styles.attempt__loading}>Problem not found.</div>;
    }

    const dataset = assignment.datasetId;

    return (
        <div
            className={`${styles.attempt} ${maximized ? styles["attempt--maximized"] : ""
                }`}
        >
            {/* ======== DESCRIPTION PANEL (left) ======== */}
            <div className={styles.attempt__description}>
                {/* Tabs */}
                <div className={styles.attempt__tabs}>
                    <button
                        className={`${styles.attempt__tab} ${styles["attempt__tab--active"]}`}
                    >
                        <FileText size={14} />
                        Description
                    </button>
                </div>

                {/* Title */}
                <h1 className={styles.attempt__title}>{assignment.title}</h1>

                {/* Difficulty */}
                <span
                    className={`${styles.attempt__difficulty} ${styles[`attempt__difficulty--${assignment.difficulty}`]
                        }`}
                >
                    {assignment.difficulty.charAt(0).toUpperCase() +
                        assignment.difficulty.slice(1)}
                </span>

                {/* Question */}
                <p className={styles.attempt__question}>{assignment.question}</p>

                {/* Table schemas */}
                {dataset?.tables?.map((table) => (
                    <div key={table.tableName}>
                        <div className={styles["attempt__schema-label"]}>Table:</div>
                        <div className={styles["attempt__table-name"]}>
                            {table.tableName}
                        </div>

                        <table className={styles["attempt__schema-table"]}>
                            <thead>
                                <tr>
                                    <th>Column Name</th>
                                    <th>Type</th>
                                </tr>
                            </thead>
                            <tbody>
                                {table.columns.map((col) => (
                                    <tr key={col.columnName}>
                                        <td>{col.columnName}</td>
                                        <td>{col.dataType}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))}
            </div>

            {/* ======== RIGHT PANEL (code + result) ======== */}
            <div className={styles.attempt__right}>
                {/* ---- Code section ---- */}
                <div className={styles.attempt__code}>
                    {/* Code header */}
                    <div className={styles["attempt__code-header"]}>
                        <div className={styles["attempt__code-label"]}>
                            <Code2 size={16} />
                            Code
                        </div>

                        <div className={styles["attempt__code-actions"]}>
                            {/* Mobile-only Run/Submit */}
                            <div className={styles["attempt__code-actions-mobile"]}>
                                <button
                                    className={styles["attempt__icon-btn"]}
                                    onClick={handleRun}
                                    disabled={executing || !workspaceReady}
                                    title="Run"
                                >
                                    <Play size={16} />
                                </button>
                                <button
                                    className={styles["attempt__icon-btn"]}
                                    onClick={handleSubmit}
                                    disabled={executing || !workspaceReady}
                                    title="Submit"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                            <button
                                className={styles["attempt__icon-btn"]}
                                onClick={handleGetHint}
                                disabled={hintLoading}
                                title="Get Hint"
                            >
                                <Lightbulb size={16} />
                            </button>
                            <button
                                className={styles["attempt__icon-btn"]}
                                onClick={() => setMaximized((prev) => !prev)}
                                title={maximized ? "Minimize" : "Maximize"}
                            >
                                {maximized ? (
                                    <Minimize2 size={16} />
                                ) : (
                                    <Maximize2 size={16} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Monaco Editor + Hint panel wrapper */}
                    <div className={styles["attempt__editor-wrapper"]}>
                        <Editor
                            height="100%"
                            defaultLanguage="sql"
                            defaultValue={sqlCode}
                            theme="light"
                            onChange={(value) => setSqlCode(value || "")}
                            onMount={handleEditorDidMount}
                            options={{
                                minimap: { enabled: false },
                                fontSize: 14,
                                lineNumbers: "on",
                                scrollBeyondLastLine: false,
                                wordWrap: "on",
                                automaticLayout: true,
                                padding: { top: 8 },
                            }}
                        />

                        {/* Hint overlay panel */}
                        {hintOpen && (
                            <div className={styles["attempt__hint-panel"]}>
                                <div className={styles["attempt__hint-header"]}>
                                    <div className={styles["attempt__hint-title"]}>
                                        <Lightbulb size={16} />
                                        Hint
                                    </div>
                                    <button
                                        className={styles["attempt__icon-btn"]}
                                        onClick={() => setHintOpen(false)}
                                        title="Close hint"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                                <div className={styles["attempt__hint-body"]}>
                                    {hintLoading ? (
                                        <span className={styles["attempt__hint-loading"]}>Thinking…</span>
                                    ) : (
                                        <p className={styles["attempt__hint-text"]}>{hintText}</p>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Code footer */}
                    <div className={styles["attempt__code-footer"]}>
                        <span>PostgreSQL</span>
                        <span>Ln 1, Col 1</span>
                    </div>
                </div>

                {/* ---- Result section ---- */}
                <div className={styles.attempt__result}>
                    {/* Result header */}
                    <div className={styles["attempt__result-header"]}>
                        <button
                            className={`${styles["attempt__result-tab"]} ${resultTab === "testcase"
                                ? styles["attempt__result-tab--active"]
                                : ""
                                }`}
                            onClick={() => setResultTab("testcase")}
                        >
                            Testcase
                        </button>
                        <ChevronRight
                            size={14}
                            style={{ color: "var(--muted-foreground)" }}
                        />
                        <button
                            className={`${styles["attempt__result-tab"]} ${resultTab === "result"
                                ? styles["attempt__result-tab--active"]
                                : ""
                                }`}
                            onClick={() => setResultTab("result")}
                        >
                            Test Result
                        </button>
                    </div>

                    {/* Result body */}
                    <div className={styles["attempt__result-body"]}>
                        {executing && (
                            <div className={styles["attempt__result-placeholder"]}>
                                Running…
                            </div>
                        )}

                        {!executing && !executeResult && !executeError && (
                            <div className={styles["attempt__result-placeholder"]}>
                                You must run your code first
                            </div>
                        )}

                        {!executing && executeError && (
                            <div className={styles.attempt__error}>{executeError}</div>
                        )}

                        {!executing && executeResult && (
                            <>
                                {/* Validation result */}
                                {executeResult.validation && (
                                    <div
                                        className={`${styles.attempt__validation} ${executeResult.validation.isCorrect
                                            ? styles["attempt__validation--pass"]
                                            : styles["attempt__validation--fail"]
                                            }`}
                                    >
                                        {executeResult.validation.isCorrect
                                            ? "✓ Accepted"
                                            : "✗ Wrong Answer"}
                                    </div>
                                )}

                                {/* Query output table */}
                                {executeResult.result?.rows &&
                                    executeResult.result.rows.length > 0 && (
                                        <div style={{ overflowX: "auto" }}>
                                            <table className={styles["attempt__result-table"]}>
                                                <thead>
                                                    <tr>
                                                        {executeResult.result.columns.map((col) => (
                                                            <th key={col}>{col}</th>
                                                        ))}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {executeResult.result.rows.map((row, i) => (
                                                        <tr key={i}>
                                                            {executeResult.result.columns.map((col) => (
                                                                <td key={col}>
                                                                    {String(row[col] ?? "NULL")}
                                                                </td>
                                                            ))}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    )}

                                {executeResult.result?.rows?.length === 0 && (
                                    <div className={styles["attempt__result-placeholder"]}>
                                        Query returned 0 rows
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
