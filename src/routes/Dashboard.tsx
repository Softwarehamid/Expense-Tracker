/**
 * Dashboard Component
 */

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { format, startOfMonth, endOfMonth } from "date-fns";
import dayjs from "dayjs";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type TxRow = {
  id: string;
  user_id: string;
  amount: number;
  occurred_at: string;
  note?: string;
  created_at: string;
  category_id?: string | null;
  // Supabase join can return an object or a single-item array depending on settings
  categories?: { name?: string } | { name?: string }[] | null;
};

export default function Dashboard() {
  const [transactions, setTransactions] = useState<TxRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [error, setError] = useState("");
  const [monthlyChartData, setMonthlyChartData] = useState<
    { month: string; total: number }[]
  >([]);

  // ---- data loaders --------------------------------------------------------

  async function loadTransactions() {
    try {
      setLoading(true);
      setError("");

      // Recent transactions WITH category name
      const { data: txs, error: txError } = await supabase
        .from("transactions")
        .select(
          "id, user_id, amount, occurred_at, note, created_at, category_id, categories(name)"
        )
        .order("occurred_at", { ascending: false })
        .limit(20);

      if (txError) throw txError;

      // Normalize categories to an object (not array)
      const normalized =
        (txs || []).map((tx: any) => ({
          ...tx,
          categories: Array.isArray(tx.categories)
            ? tx.categories[0]
            : tx.categories,
        })) ?? [];

      setTransactions(normalized);

      // Monthly total for current month
      const now = new Date();
      const monthStart = startOfMonth(now);
      const monthEnd = endOfMonth(now);

      const { data: monthlyData, error: monthlyError } = await supabase
        .from("transactions")
        .select("amount")
        .gte("occurred_at", format(monthStart, "yyyy-MM-dd"))
        .lte("occurred_at", format(monthEnd, "yyyy-MM-dd"));

      if (monthlyError) throw monthlyError;

      const total =
        monthlyData?.reduce((sum, tx: any) => sum + Number(tx.amount), 0) || 0;
      setMonthlyTotal(total);
    } catch (err: any) {
      setError(err.message || "Failed to load transactions");
    } finally {
      setLoading(false);
    }
  }

  async function loadMonthlyChart() {
    const start = dayjs().startOf("year").format("YYYY-MM-DD");

    const { data, error } = await supabase
      .from("transactions")
      .select("amount, occurred_at")
      .gte("occurred_at", start)
      .order("occurred_at", { ascending: true });

    if (error) {
      setMonthlyChartData([]);
      return;
    }

    const grouped: Record<string, number> = {};
    (data || []).forEach((tx: any) => {
      const m = dayjs(tx.occurred_at).format("MMM");
      grouped[m] = (grouped[m] || 0) + Number(tx.amount);
    });

    const chartData = Object.entries(grouped).map(([month, total]) => ({
      month,
      total,
    }));

    setMonthlyChartData(chartData);
  }

  useEffect(() => {
    loadTransactions();
    loadMonthlyChart();
  }, []);

  // ---- helpers -------------------------------------------------------------

  function formatCurrency(amount: number): string {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  }

  function formatDate(dateString: string): string {
    return format(new Date(dateString), "MMM dd, yyyy");
  }

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("transactions").delete().eq("id", id);
    if (!error) setTransactions((rows) => rows.filter((r) => r.id !== id));
  };

  // ---- UI -----------------------------------------------------------------

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neutral-900 mx-auto" />
          <p className="mt-2 text-neutral-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
        <p className="text-neutral-600 mt-2">
          Track your expenses and manage your budget
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <h2 className="text-lg font-semibold text-neutral-900 mb-2">
          This Month
        </h2>
        <div className="text-3xl font-bold text-neutral-900">
          {formatCurrency(monthlyTotal)}
        </div>
        <p className="text-sm text-neutral-600 mt-1">
          Total spent in {format(new Date(), "MMMM yyyy")}
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <h2 className="text-lg font-semibold text-neutral-900 mb-2">
          Monthly Expenses (This Year)
        </h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart
            data={monthlyChartData}
            margin={{ top: 20, right: 30, left: 0, bottom: 0 }}
          >
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total" fill="#6366f1" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-neutral-200">
        <div className="p-6 border-b border-neutral-200">
          <h2 className="text-lg font-semibold text-neutral-900">
            Recent Transactions
          </h2>
          <p className="text-neutral-600 text-sm mt-1">
            Your latest 20 transactions
          </p>
        </div>

        {transactions.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-neutral-400 text-4xl mb-4">📊</div>
            <h3 className="text-lg font-medium text-neutral-900 mb-2">
              No transactions yet
            </h3>
            <p className="text-neutral-600 mb-4">
              Start tracking your expenses by adding your first transaction.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-200">
            {transactions.map((tx) => (
              <div
                key={tx.id}
                className="p-6 hover:bg-neutral-50 transition-colors flex justify-between items-center"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">💳</div>
                    <div>
                      <p className="font-medium text-neutral-900">
                        {tx.note || "Untitled Transaction"}
                      </p>
                      <p className="text-sm text-neutral-600">
                        {formatDate(tx.occurred_at)}
                      </p>
                      {tx.category_id && (
                        <span className="mt-1 inline-block rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-700">
                          {(Array.isArray(tx.categories)
                            ? tx.categories[0]?.name
                            : tx.categories?.name) ?? ""}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right flex items-center gap-2">
                  <p className="text-lg font-semibold text-neutral-900">
                    {formatCurrency(Number(tx.amount))}
                  </p>
                  <button
                    className="ml-2 text-red-600 hover:underline"
                    onClick={() => handleDelete(tx.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
