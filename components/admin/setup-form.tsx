"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { adminLoginEmail } from "@/lib/admin-login";
import { createClient } from "@/lib/supabase/client";

export function SetupForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    setMessage("");
    const data = new FormData(event.currentTarget);
    const email = adminLoginEmail(String(data.get("login") || ""));
    const password = String(data.get("password") || "");
    if (password.length < 8) {
      setPending(false);
      setError("Use a password of at least 8 characters.");
      return;
    }

    const supabase = createClient();
    const signUp = await supabase.auth.signUp({ email, password });
    if (signUp.error) {
      setPending(false);
      setError(signUp.error.message);
      return;
    }
    if (!signUp.data.session) {
      setPending(false);
      setMessage("The account was saved, but Supabase did not start a session. Turn off Confirm email in Authentication → Providers → Email, run the confirm script, then sign in.");
      return;
    }

    const claim = await supabase.rpc("claim_admin");
    if (claim.error) {
      await supabase.auth.signOut();
      setPending(false);
      setError(claim.error.message.includes("already exists") ? "An admin already exists. Sign in instead." : claim.error.message);
      return;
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
        <input name="password" type="password" autoComplete="new-password" minLength={8} required />
      </label>
      {error ? <p className="form-error">{error}</p> : null}
      {message ? <p className="form-ok">{message}</p> : null}
      <button className="btn btn-solid btn-block" type="submit" disabled={pending}>
        {pending ? "Creating…" : "Create admin account"}
      </button>
    </form>
  );
}
