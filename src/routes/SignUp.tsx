import { useState, FormEvent } from "react";
import { supabase } from "../lib/supabase";
import { Link } from "react-router-dom";

export default function SignUp() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [msg, setMsg] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg("");
    const { error } = await supabase.auth.signUp({
      email,
      password: pw,
      options: { emailRedirectTo: window.location.origin },
    });

    if (error) {
      setMsg(error.message);
    } else {
      setMsg("Check your email to confirm your account.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-sm mx-auto space-y-3">
      <h1 className="text-2xl font-bold">Create account</h1>
      {msg && <p className="text-sm">{msg}</p>}
      <input
        className="w-full border p-2 rounded"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        className="w-full border p-2 rounded"
        type="password"
        placeholder="Password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
      />
      <button className="w-full bg-neutral-900 text-white rounded p-2">
        Sign up
      </button>
      <p className="text-sm">
        Already have an account?{" "}
        <Link to="/signin" className="underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
