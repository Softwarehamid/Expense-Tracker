import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

/**
 * useRequireAuth hook
 * Redirects to /signin if user is not authenticated
 */
export function useRequireAuth() {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate("/signin", { replace: true });
      }
    });
  }, [navigate]);
}
