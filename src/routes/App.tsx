/**
 * Main App Layout Component
 * 
 * This is the root layout component that provides:
 * - Navigation header with app links
 * - Sign out functionality
 * - Consistent page structure and styling
 * - Outlet for nested routes
 */

import { Outlet, Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";

export default function App() {
  const navigate = useNavigate();
  const { user } = useAuth();

  /**
   * Handle user sign out
   * Clears the session and redirects to sign-in page
   */
  async function handleSignOut() {
    const { error } = await supabase.auth.signOut();
    if (!error) {
      navigate("/signin");
    }
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      {/* Main navigation header */}
      <header className="bg-white border-b border-neutral-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Navigation links */}
            <nav className="flex items-center gap-6">
              <Link 
                to="/" 
                className="text-lg font-semibold text-neutral-900 hover:text-neutral-700 transition-colors"
              >
                💰 Expense Tracker
              </Link>
              <div className="flex gap-4">
                <Link 
                  to="/" 
                  className="text-neutral-600 hover:text-neutral-900 transition-colors font-medium"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/add" 
                  className="text-neutral-600 hover:text-neutral-900 transition-colors font-medium"
                >
                  Add Transaction
                </Link>
              </div>
            </nav>

            {/* User info and sign out */}
            {user && (
              <div className="flex items-center gap-4">
                <span className="text-sm text-neutral-600">
                  {user.email}
                </span>
                <button 
                  onClick={handleSignOut}
                  className="px-4 py-2 bg-neutral-900 text-white rounded-lg hover:bg-neutral-800 transition-colors font-medium"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main content area */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}