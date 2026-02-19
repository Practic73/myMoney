import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "./context/AuthContext.jsx";
import AuthPanel from "./components/AuthPanel.jsx";
import CategoryManager from "./components/CategoryManager.jsx";
import TransactionForm from "./components/TransactionForm.jsx";
import Dashboard from "./components/Dashboard.jsx";
import BalanceView from "./components/BalanceView.jsx";
import RecurringManager from "./components/RecurringManager.jsx";
import { attachToken, apiClient } from "./api/client.js";

const CATEGORY_ERROR = "Не удалось загрузить категории";
const TRANSACTION_ERROR = "Не удалось загрузить транзакции";
const BALANCE_ERROR = "Не удалось загрузить остатки";
const RECURRING_ERROR = "Не удалось загрузить автоплатежи";
const INITIAL_BALANCE = { totalIncome: 0, totalExpense: 0, currentBalance: 0 };
const formatDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const buildPresetRange = (preset) => {
  const today = new Date();
  const todayStr = formatDate(today);

  switch (preset) {
    case "DAY":
      return { preset, startDate: todayStr, endDate: todayStr };
    case "MONTH":
      return {
        preset,
        startDate: formatDate(new Date(today.getFullYear(), today.getMonth(), 1)),
        endDate: todayStr,
      };
    case "YEAR":
      return {
        preset,
        startDate: formatDate(new Date(today.getFullYear(), 0, 1)),
        endDate: todayStr,
      };
    default:
      return { preset: "ALL", startDate: null, endDate: null };
  }
};
const TRANSACTION_LIMIT = 50;

const App = () => {
  const { token, setToken } = useAuth();
  const [categories, setCategories] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [recurringTransactions, setRecurringTransactions] = useState([]);
  const [balance, setBalance] = useState(INITIAL_BALANCE);
  const [transactionFilter, setTransactionFilter] = useState(() => buildPresetRange("MONTH"));
  const [error, setError] = useState("");

  const safeClearError = (message) => {
    setError((prev) => (prev === message ? "" : prev));
  };

  const fetchCategories = useCallback(async () => {
    if (!token) return [];
    try {
      const { data } = await apiClient.get("/categories");
      setCategories(data);
      safeClearError(CATEGORY_ERROR);
      return data;
    } catch (err) {
      setError(CATEGORY_ERROR);
      return [];
    }
  }, [token]);

  const fetchTransactions = useCallback(async () => {
    if (!token) return [];
    try {
      const params = { limit: TRANSACTION_LIMIT };
      if (transactionFilter.startDate) {
        params.startDate = transactionFilter.startDate;
      }
      if (transactionFilter.endDate) {
        params.endDate = transactionFilter.endDate;
      }
      const { data } = await apiClient.get("/transactions", { params });
      setTransactions(data);
      safeClearError(TRANSACTION_ERROR);
      return data;
    } catch (err) {
      setError(TRANSACTION_ERROR);
      return [];
    }
  }, [token, transactionFilter]);

  const fetchBalance = useCallback(async () => {
    if (!token) return null;
    try {
      const { data } = await apiClient.get("/stats/balance");
      setBalance(data);
      safeClearError(BALANCE_ERROR);
      return data;
    } catch (err) {
      setError(BALANCE_ERROR);
      return null;
    }
  }, [token]);

  const fetchRecurringTransactions = useCallback(async () => {
    if (!token) return [];
    try {
      const { data } = await apiClient.get("/recurring");
      setRecurringTransactions(data);
      safeClearError(RECURRING_ERROR);
      return data;
    } catch (err) {
      setError(RECURRING_ERROR);
      return [];
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      attachToken(token);
      setError("");
      fetchCategories();
      fetchBalance();
      fetchRecurringTransactions();
    } else {
      attachToken(null);
      setCategories([]);
      setTransactions([]);
      setRecurringTransactions([]);
      setBalance(INITIAL_BALANCE);
    }
  }, [token, fetchCategories, fetchBalance, fetchRecurringTransactions]);

  useEffect(() => {
    if (token) {
      fetchTransactions();
    }
  }, [token, fetchTransactions]);

  const handleLogout = useCallback(() => {
    setToken(null);
  }, [setToken]);

  const handleCreateCategory = useCallback(
    async (payload) => {
      if (!token) return;
      await apiClient.post("/categories", payload);
      await fetchCategories();
    },
    [token, fetchCategories]
  );

  const handleToggleFavorite = useCallback(
    async (categoryId) => {
      if (!token) return;
      await apiClient.patch(`/categories/${categoryId}/favorite`);
      await fetchCategories();
    },
    [token, fetchCategories]
  );

  const handleDeleteCategory = useCallback(
    async (categoryId) => {
      if (!token) return;
      await apiClient.delete(`/categories/${categoryId}`);
      await fetchCategories();
      await fetchTransactions();
      await fetchBalance();
      await fetchRecurringTransactions();
    },
    [token, fetchCategories, fetchTransactions, fetchBalance, fetchRecurringTransactions]
  );

  const handleTransactionCreated = useCallback(async () => {
    await fetchTransactions();
    await fetchBalance();
  }, [fetchTransactions, fetchBalance]);

  const handleRangePresetChange = useCallback((preset) => {
    setTransactionFilter(buildPresetRange(preset));
  }, []);

  const handleCustomRangeChange = useCallback((range) => {
    setTransactionFilter({
      preset: "CUSTOM",
      startDate: range.startDate ?? null,
      endDate: range.endDate ?? null,
    });
  }, []);

  const handleCreateRecurring = useCallback(
    async (payload) => {
      if (!token) return;
      await apiClient.post("/recurring", payload);
      await fetchRecurringTransactions();
    },
    [token, fetchRecurringTransactions]
  );

  const handleDeleteRecurring = useCallback(
    async (recurringId) => {
      if (!token) return;
      await apiClient.delete(`/recurring/${recurringId}`);
      await fetchRecurringTransactions();
    },
    [token, fetchRecurringTransactions]
  );

  const content = useMemo(() => {
    if (!token) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950/90">
          <AuthPanel />
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-slate-950 text-slate-100">
        <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-slate-400">myMoney</p>
              <h1 className="text-2xl font-semibold">Личный финансовый дашборд</h1>
            </div>
            <div className="flex items-center gap-4">
              <nav className="flex gap-2 text-sm">
                <a href="#dashboard" className="rounded-xl border border-slate-700 px-3 py-1 hover:border-emerald-400">
                  Дашборд
                </a>
                <a href="#balance" className="rounded-xl border border-slate-700 px-3 py-1 hover:border-emerald-400">
                  Остатки
                </a>
              </nav>
              <button className="secondary" onClick={handleLogout}>
                Выйти
              </button>
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl space-y-6 px-6 py-8">
          <section id="balance">
            <BalanceView balance={balance} />
          </section>
          <section className="grid gap-6 lg:grid-cols-3" id="dashboard">
            <div className="lg:col-span-2 space-y-6">
              <Dashboard
                transactions={transactions}
                filter={transactionFilter}
                onPresetChange={handleRangePresetChange}
                onCustomRangeChange={handleCustomRangeChange}
              />
              <TransactionForm
                categories={categories}
                loadCategories={fetchCategories}
                onTransactionCreated={handleTransactionCreated}
              />
            </div>
            <aside className="space-y-6">
              <CategoryManager
                categories={categories}
                onCreateCategory={handleCreateCategory}
                onToggleFavorite={handleToggleFavorite}
                onDeleteCategory={handleDeleteCategory}
              />
              <RecurringManager
                categories={categories}
                recurring={recurringTransactions}
                onCreateRecurring={handleCreateRecurring}
                onDeleteRecurring={handleDeleteRecurring}
              />
            </aside>
          </section>
        </main>
        {error && (
          <div className="fixed bottom-6 right-6 rounded-xl bg-rose-600/90 px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}
      </div>
    );
  }, [
    token,
    transactions,
    categories,
    balance,
    transactionFilter,
    recurringTransactions,
    handleLogout,
    fetchCategories,
    handleTransactionCreated,
    handleCreateCategory,
    handleToggleFavorite,
    handleDeleteCategory,
    handleRangePresetChange,
    handleCustomRangeChange,
    handleCreateRecurring,
    handleDeleteRecurring,
    error,
  ]);

  return content;
};

export default App;
