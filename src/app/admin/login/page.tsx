"use client";

import PublicFormProtection, { usePublicFormProtection } from "@/components/PublicFormProtection";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, FormError, Input, Label } from "@/components/ui";

export default function AdminLoginPage() {
  const protection = usePublicFormProtection("login");
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!protection.ready) return;
    setSubmitting(true);
    setError("");

    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: username, password, ...protection.payload(e.currentTarget) }),
    });

    if (!res.ok) {
      if (res.status === 400) protection.retry();
      setSubmitting(false);
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Incorrect username or password.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col justify-center px-6 py-24">
      <h1 className="text-center text-2xl font-medium tracking-tight">Admin Login</h1>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <PublicFormProtection protection={protection} />
        <div>
          <Label htmlFor="username">Username</Label>
          <Input
            id="username"
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            required
            autoFocus
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <FormError>{error}</FormError>}

        <Button type="submit" disabled={submitting || !protection.ready} className="w-full">
          {submitting ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </div>
  );
}
