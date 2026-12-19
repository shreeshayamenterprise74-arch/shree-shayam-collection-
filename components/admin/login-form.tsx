"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { adminLoginEmail } from "@/lib/admin-login";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const email = adminLoginEmail(String(data.get("login") || ""));
    const password = String(data.get("password") || "");
    const supabase = createClient();
    const signIn = await supabase.auth.signInWithPassword({ email, password });
    if (signIn.error || !signIn.data.user) {
      setPending(false);
      const message = signIn.error?.message || "Could not sign in.";
      setError(
        /not confirmed/i.test(message)
          ? "This account is still marked unconfirmed in Supabase. Run the confirm script in the SQL editor, then sign in again."
          : "That email or password was not accepted. Use the same password you chose when creating the account.",
      );
      return;
    }

    const existing = await supabase.from("admin_users").select("user_id").eq("user_id", signIn.data.user.id).maybeSingle();
    if (!existing.data) {
      const claim = await supabase.rpc("claim_admin");
      if (claim.error) {
        await supabase.auth.signOut();
        setPending(false);
        setError("This account is not an admin.");
        return;
      }
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <form className="admin-card" onSubmit={onSubmit}>
      <label className="field">
        <span className="field-label">Login id</span>
        <input name="login" type="text" autoComplete="username" required />
      </label>
      <label className="field">
        <span className="field-label">Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      <button className="btn btn-solid btn-block" type="submit" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
