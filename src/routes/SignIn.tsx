/**
 * Sign In Page Component
 *
 * This component handles user authentication with:
 * - Email and password sign-in form
 * - Error handling and display
 * - Form validation
 * - Automatic redirect after successful sign-in
 */

import { FormEvent, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate, useLocation, Link } from "react-router-dom";

export default function SignIn() {
  // Form state
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const nav = useNavigate();
  const loc = useLocation();
  const from = (loc.state as any)?.from?.pathname || "/";

  /**
   * Handle form submission for sign-in
   * Validates input, attempts authentication, and handles errors
   */
  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr("");

    // Attempt to sign in with Supabase Auth
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pw,
    });

    if (error) setErr(error.message);
    else nav(from, { replace: true }); // go back to where user was heading
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Welcome Back</h1>
          <p className="text-neutral-600 mt-2">
            Sign in to your expense tracker
          </p>
        </div>

        {/* Sign-in form */}
        <form onSubmit={onSubmit} className="space-y-6">
          {/* Error display */}
          {err && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600 text-sm">{err}</p>
            </div>
          )}

          {/* Email input */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password input */}
          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              placeholder="Enter your password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            className="w-full bg-neutral-900 text-white py-3 px-4 rounded-lg hover:bg-neutral-800 focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 transition-all font-medium"
          >
            Sign In
          </button>
        </form>

        {/* Sign up link */}
        <div className="mt-6 text-center">
          <p className="text-neutral-600 text-sm">
            Don’t have an account?{" "}
            <Link to="/signup" className="underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
