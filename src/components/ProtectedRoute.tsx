/**
 * Protected Route Component
 *
 * This component wraps routes that require authentication.
 * It automatically redirects unauthenticated users to the sign-in page
 * and shows a loading state while checking authentication.
 */

import { ReactNode, useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const loc = useLocation();

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setAuthed(!!data.session);
      setChecking(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setAuthed(!!session);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  if (checking) return null; // or a spinner component

  // if not logged in, send to /signin and remember where they tried to go
  return authed ? (
    <>{children}</>
  ) : (
    <Navigate to="/signin" state={{ from: loc }} replace />
  );
}
