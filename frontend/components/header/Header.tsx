"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHeaderActions } from "./HeaderActionsContext";
import styles from "./Header.module.scss";

export default function Header() {
    const { actions } = useHeaderActions();
    const router = useRouter();
    const [user, setUser] = useState<{ name: string } | null>(null);

    useEffect(() => {
        const checkAuth = () => {
            const userData = localStorage.getItem("user");
            if (userData) {
                try {
                    setUser(JSON.parse(userData));
                } catch (e) {
                    setUser(null);
                }
            } else {
                setUser(null);
            }
        };

        checkAuth();

        window.addEventListener("auth-change", checkAuth);
        return () => window.removeEventListener("auth-change", checkAuth);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
        window.dispatchEvent(new Event("auth-change"));
        router.push("/login");
    };

    return (
        <header className={styles.header}>
            <div className={styles.header__container}>
                {/* ---- Brand: Logo + Name ---- */}
                <Link href="/" className={styles.header__brand}>
                    <Image
                        src="/logo.svg"
                        alt="SQLStudio logo"
                        width={40}
                        height={28}
                        className={styles.header__logo}
                        priority
                    />
                    <span className={styles.header__title}>SQLStudio</span>
                </Link>

                {/* ---- Nav links (inline after brand) ---- */}
                <nav className={styles.header__nav}>
                    <Link href="/problems" className={styles.header__link}>
                        Problems
                    </Link>
                </nav>

                {/* ---- Auth links (Push to right) ---- */}
                <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "1rem" }}>
                    {user ? (
                        <>
                            <span style={{ fontSize: "0.875rem", color: "var(--foreground)" }}>
                                Hello, {user.name}
                            </span>
                            <button
                                onClick={handleLogout}
                                style={{
                                    fontSize: "0.875rem",
                                    fontWeight: 500,
                                    color: "var(--muted-foreground)",
                                    background: "none",
                                    border: "none",
                                    cursor: "pointer",
                                }}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login" style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--muted-foreground)", textDecoration: "none" }}>
                                Login
                            </Link>
                            <Link href="/signup" style={{
                                fontSize: "0.875rem",
                                fontWeight: 500,
                                backgroundColor: "var(--primary)",
                                color: "var(--primary-foreground)",
                                padding: "0.5rem 1rem",
                                borderRadius: "6px",
                                textDecoration: "none"
                            }}>
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>

                {/* ---- Right-side actions (Run/Submit — injected by pages) ---- */}
                {actions && <div className={styles.header__actions}>{actions}</div>}
            </div>
        </header>
    );
}
