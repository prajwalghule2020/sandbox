"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignupPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch("http://localhost:5000/api/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await res.json();

            if (res.ok) {
                localStorage.setItem("token", data.token);
                localStorage.setItem("user", JSON.stringify(data));
                window.dispatchEvent(new Event("auth-change"));
                router.push("/problems");
            } else {
                setError(data.message || "Signup failed");
            }
        } catch (err) {
            setError("An error occurred during signup. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page__container">
            <div className="auth-page__header">
                <h1>Create an account</h1>
                <p>Enter your information to create an account</p>
            </div>

            {error && <p style={{ color: "var(--destructive)", marginBottom: "1rem", textAlign: "center", fontSize: "0.875rem" }}>{error}</p>}

            <form className="auth-form" onSubmit={handleSignup}>
                <div className="auth-form__field">
                    <Label htmlFor="name">Name</Label>
                    <Input
                        id="name"
                        type="text"
                        placeholder="John Doe"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                <div className="auth-form__field">
                    <Label htmlFor="email">Email</Label>
                    <Input
                        id="email"
                        type="email"
                        placeholder="m@example.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>

                <div className="auth-form__field">
                    <Label htmlFor="password">Password</Label>
                    <Input
                        id="password"
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div className="auth-form__submit">
                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? "Signing Up..." : "Sign Up"}
                    </Button>
                </div>
            </form>

            <div className="auth-form__footer">
                Already have an account? <Link href="/login">Sign in</Link>
            </div>
        </div>
    );
}
