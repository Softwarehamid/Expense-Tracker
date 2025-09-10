/**
 * Add Transaction Component
 *
 * This component provides a form to add new transactions with:
 * - Amount input with validation
 * - Date picker (defaults to today)
 * - Optional note field
 * - Form validation and error handling
 * - Success feedback
 */

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../hooks/useAuth";

export default function Add() {
  const navigate = useNavigate();
  // Form state
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(() => {
    // Default to today's date in YYYY-MM-DD format
    return new Date().toISOString().slice(0, 10);
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>(
    []
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | "">("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [catError, setCatError] = useState<string>("");

  const { user } = useAuth();

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from("categories")
        .select("id,name")
        .order("name", { ascending: true });
      setCategories((data ?? []).sort((a, b) => a.name.localeCompare(b.name)));
    })();
  }, []);

  /**
   * Handle form submission
   * Validates input, creates transaction, and provides user feedback
   */
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    // Form validation
    if (!amount || Number(amount) <= 0) {
      setMessage("Please enter a valid amount greater than 0");
      setLoading(false);
      return;
    }

    if (!date) {
      setMessage("Please select a date");
      setLoading(false);
      return;
    }

    if (!user) {
      setMessage("You must be signed in to add transactions");
      setLoading(false);
      return;
    }

    try {
      // Create new transaction in database
      const { error } = await supabase.from("transactions").insert({
        amount: Number(amount),
        note: note.trim() || null, // Use null if note is empty
        occurred_at: date,
        user_id: user.id, // Associate with current user
        category_id: selectedCategoryId || null,
      });

      if (error) throw error;

      // Success! Clear form and show success message
      setAmount("");
      setNote("");
      setDate(new Date().toISOString().slice(0, 10)); // Reset to today
      setMessage("Transaction added successfully!");
      setSaved(true);

      // Clear success message after 3 seconds
      setTimeout(() => {
        setMessage("");
        setSaved(false);
      }, 3000);
    } catch (err: any) {
      setMessage(err.message || "Failed to add transaction");
    } finally {
      setLoading(false);
    }
  };

  /**
   * Format currency input as user types
   */
  function handleAmountChange(value: string) {
    // Allow only numbers and decimal point
    const numericValue = value.replace(/[^\d.]/g, "");

    // Ensure only one decimal point
    const parts = numericValue.split(".");
    if (parts.length > 2) {
      return;
    }

    // Limit decimal places to 2
    if (parts[1] && parts[1].length > 2) {
      return;
    }

    setAmount(numericValue);
  }

  async function handleAddCategory() {
    const name = newCategoryName.trim();
    setCatError("");
    if (!name) return;
    // client-side duplicate guard (case-insensitive)
    if (categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      setCatError("You already have a category with that name.");
      return;
    }
    try {
      setAddingCategory(true);
      const { data, error } = await supabase
        .from("categories")
        .insert([{ name, type: "expense" }])
        .select("id, name")
        .single();
      if (error) {
        if ((error as any).code === "23505") {
          setCatError("That category already exists.");
        } else {
          setCatError(error.message);
        }
        return;
      }
      setCategories((prev) =>
        [...prev, data!].sort((a, b) => a.name.localeCompare(b.name))
      );
      setSelectedCategoryId(data!.id);
      setNewCategoryName("");
    } finally {
      setAddingCategory(false);
    }
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900">Add Transaction</h1>
        <p className="text-neutral-600 mt-2">Record a new expense or income</p>
      </div>

      {/* Success message banner */}
      {saved && (
        <div className="p-4 mb-6 rounded-lg bg-green-50 border border-green-200">
          <p className="text-sm text-green-600">
            Transaction added successfully!
          </p>
          <button
            onClick={() => navigate("/dashboard")}
            className="mt-2 text-sm font-medium text-neutral-900 underline"
          >
            Back to Dashboard
          </button>
        </div>
      )}

      {/* Transaction form */}
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <form onSubmit={onSubmit} className="space-y-6">
          {/* Message display (success or error) */}
          {message && (
            <div
              className={`p-4 rounded-lg ${
                saved
                  ? "bg-green-50 border border-green-200"
                  : "bg-red-50 border border-red-200"
              }`}
            >
              <p
                className={`text-sm ${
                  saved ? "text-green-600" : "text-red-600"
                }`}
              >
                {message}
              </p>
            </div>
          )}

          {/* Amount input */}
          <div>
            <label
              htmlFor="amount"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Amount <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-neutral-500 text-lg">$</span>
              </div>
              <input
                id="amount"
                type="text"
                inputMode="decimal"
                required
                className="w-full pl-8 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
                placeholder="0.00"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                disabled={loading}
              />
            </div>
            <p className="text-xs text-neutral-600 mt-1">
              Enter the transaction amount
            </p>
          </div>

          {/* Date input */}
          <div>
            <label
              htmlFor="date"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Date <span className="text-red-500">*</span>
            </label>
            <input
              id="date"
              type="date"
              required
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              disabled={loading}
            />
            <p className="text-xs text-neutral-600 mt-1">
              When did this transaction occur?
            </p>
          </div>

          {/* Category dropdown */}
          <div>
            <label
              htmlFor="category"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Category
            </label>
            <select
              id="category"
              value={selectedCategoryId ?? ""}
              onChange={(e) => setSelectedCategoryId(e.target.value || "")}
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              disabled={loading}
            >
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Add new category"
              className="w-full px-4 py-2 border border-neutral-300 rounded-lg mb-2"
            />
            <button
              onClick={handleAddCategory}
              disabled={!newCategoryName.trim() || addingCategory}
              className="bg-neutral-900 text-white rounded px-4 py-2"
            >
              {addingCategory ? "Adding…" : "Add Category"}
            </button>
            {catError && (
              <p className="text-sm text-red-600 mt-1">{catError}</p>
            )}
          </div>

          {/* Note input */}
          <div>
            <label
              htmlFor="note"
              className="block text-sm font-medium text-neutral-700 mb-2"
            >
              Note
            </label>
            <input
              id="note"
              type="text"
              className="w-full px-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-neutral-900 focus:border-transparent transition-all"
              placeholder="What was this transaction for? (optional)"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={loading}
              maxLength={200}
            />
            <p className="text-xs text-neutral-600 mt-1">
              Optional description ({note.length}/200 characters)
            </p>
          </div>

          {/* Submit button */}
          <div className="actions flex gap-2">
            <button
              type="submit"
              disabled={loading || !amount}
              className="w-full bg-neutral-900 text-white py-3 px-4 rounded-lg hover:bg-neutral-800 focus:ring-2 focus:ring-neutral-900 focus:ring-offset-2 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Adding Transaction..." : "Add Transaction"}
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="w-full bg-neutral-200 text-neutral-900 py-3 px-4 rounded-lg hover:bg-neutral-300 transition-all font-medium"
            >
              Back to Dashboard
            </button>
          </div>
        </form>
      </div>

      {/* Tips section */}
      <div className="mt-8 bg-neutral-100 rounded-lg p-4">
        <h3 className="font-medium text-neutral-900 mb-2">💡 Tips</h3>
        <ul className="text-sm text-neutral-600 space-y-1">
          <li>• Add detailed notes to better track your spending patterns</li>
          <li>• Set the correct date if adding past transactions</li>
          <li>• All amounts are stored as positive values</li>
        </ul>
      </div>
    </div>
  );
}
