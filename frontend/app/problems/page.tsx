"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FileText } from "lucide-react";
import styles from "./Problems.module.scss";

interface Assignment {
    _id: string;
    title: string;
    difficulty: "easy" | "medium" | "hard";
}

const API_BASE = "http://localhost:5000/api";

export default function ProblemsPage() {
    const [assignments, setAssignments] = useState<Assignment[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchAssignments = async () => {
            try {
                const res = await fetch(`${API_BASE}/assignments`);
                if (!res.ok) throw new Error("Failed to fetch problems");
                const data = await res.json();
                setAssignments(data.assignments);
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Something went wrong"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchAssignments();
    }, []);

    if (loading) {
        return (
            <div className={styles.problems}>
                <div className={styles.problems__container}>
                    <h1 className={styles.problems__heading}>Problems</h1>
                    <div className={styles.problems__loading}>Loading problems…</div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className={styles.problems}>
                <div className={styles.problems__container}>
                    <h1 className={styles.problems__heading}>Problems</h1>
                    <div className={styles.problems__error}>
                        <span>{error}</span>
                    </div>
                </div>
            </div>
        );
    }

    if (assignments.length === 0) {
        return (
            <div className={styles.problems}>
                <div className={styles.problems__container}>
                    <h1 className={styles.problems__heading}>Problems</h1>
                    <div className={styles.problems__empty}>
                        No problems available yet.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.problems}>
            <div className={styles.problems__container}>
                <h1 className={styles.problems__heading}>Problems</h1>

                <ul className={styles.problems__list}>
                    {assignments.map((assignment) => (
                        <li key={assignment._id} className={styles.problems__row}>
                            <Link
                                href={`/problems/${assignment._id}`}
                                className={styles.problems__info}
                            >
                                <span className={styles.problems__indicator} />
                                <span className={styles.problems__title}>
                                    {assignment.title}
                                </span>
                            </Link>

                            <div className={styles.problems__meta}>
                                <Link
                                    href={`/problems/${assignment._id}`}
                                    className={styles.problems__solution}
                                >
                                    <FileText
                                        size={16}
                                        className={styles["problems__solution-icon"]}
                                    />
                                    Solve
                                </Link>

                                <span
                                    className={`${styles.problems__difficulty} ${styles[
                                        `problems__difficulty--${assignment.difficulty}`
                                        ]
                                        }`}
                                >
                                    {assignment.difficulty.charAt(0).toUpperCase() +
                                        assignment.difficulty.slice(1)}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
