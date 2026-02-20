import { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import AuthPanel from "./components/AuthPanel.jsx";
import { attachToken, apiClient } from "./api/client.js";
import AppLayout from "./components/layout/AppLayout.jsx";
import QuickAddTransaction from "./components/QuickAddTransaction.jsx";
import HomeDashboard from "./pages/HomeDashboard.jsx";
import TransactionsPage from "./pages/TransactionsPage.jsx";
import GoalsPage from "./pages/GoalsPage.jsx";
import RecurringPage from "./pages/RecurringPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";

const CATEGORY_ERROR = "Не удалось загрузить категории";
const TRANSACTION_ERROR = "Не удалось загрузить транзакции";
const RECURRING_ERROR = "Не удалось загрузить автоплатежи";
const GOAL_ERROR = "Не удалось загрузить цели";
const SUMMARY_ERROR = "Не удалось обновить дашборд";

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
  const [goals, setGoals] = useState([]);
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [transactionFilter, setTransactionFilter] = useState(() => ({
    ...buildPresetRange("MONTH"),
    searchQuery: "",
    tags: [],
    categoryId: "",
  }));
  const [error, setError] = useState("");
  const [quickAddOpen, setQuickAddOpen] = useState(false);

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
      if (transactionFilter.searchQuery?.trim()) {
        params.searchQuery = transactionFilter.searchQuery.trim();
      }
      if (transactionFilter.categoryId) {
        params.categoryId = Number(transactionFilter.categoryId);
      }
      if (transactionFilter.tags?.length) {
        params.tags = transactionFilter.tags;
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

  const fetchGoals = useCallback(async () => {
    if (!token) return [];
    try {
      const { data } = await apiClient.get("/goals");
      setGoals(data);
      safeClearError(GOAL_ERROR);
      return data;
    } catch (err) {
      setError(GOAL_ERROR);
      return [];
    }
  }, [token]);

  const fetchDashboardSummary = useCallback(async () => {
    if (!token) return null;
    try {
      const { data } = await apiClient.get("/dashboard/summary");
      setDashboardSummary(data);
      safeClearError(SUMMARY_ERROR);
      return data;
    } catch (err) {
      setError(SUMMARY_ERROR);
      return null;
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      attachToken(token);
      setError("");
      fetchCategories();
      fetchRecurringTransactions();
      fetchGoals();
      fetchDashboardSummary();
    } else {
      attachToken(null);
      setCategories([]);
      setTransactions([]);
      setRecurringTransactions([]);
      setGoals([]);
      setDashboardSummary(null);
    }
  }, [token, fetchCategories, fetchRecurringTransactions, fetchGoals, fetchDashboardSummary]);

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
      await apiClient.patch(/categories//favorite);
      await fetchCategories();
    },
    [token, fetchCategories]
  );

  const handleDeleteCategory = useCallback(
    async (categoryId) => {
      if (!token) return;
      await apiClient.delete(/categories/);
      await fetchCategories();
      await fetchTransactions();
      await fetchDashboardSummary();
      await fetchRecurringTransactions();
    },
    [token, fetchCategories, fetchTransactions, fetchDashboardSummary, fetchRecurringTransactions]
  );

  const handleTransactionCreated = useCallback(async () => {
    await Promise.all([fetchTransactions(), fetchGoals(), fetchDashboardSummary()]);
  }, [fetchTransactions, fetchGoals, fetchDashboardSummary]);

  const handleRangePresetChange = useCallback((preset) => {
    setTransactionFilter((prev) => ({
      ...prev,
      ...buildPresetRange(preset),
    }));
  }, []);

  const handleCustomRangeChange = useCallback((range) => {
    setTransactionFilter((prev) => ({
      ...prev,
      preset: "CUSTOM",
      startDate: range.startDate ?? null,
      endDate: range.endDate ?? null,
    }));
  }, []);

  const handleSearchChange = useCallback((value) => {
    setTransactionFilter((prev) => ({
      ...prev,
      searchQuery: value,
    }));
  }, []);

  const handleTagFilterToggle = useCallback((tag) => {
    setTransactionFilter((prev) => {
      const exists = prev.tags.includes(tag);
      const tags = exists ? prev.tags.filter((item) => item !== tag) : [...prev.tags, tag];
      return { ...prev, tags };
    });
  }, []);

  const handleClearTagFilters = useCallback(() => {
    setTransactionFilter((prev) => ({ ...prev, tags: [] }));
  }, []);

  const handleCategoryFilterChange = useCallback((value) => {
    setTransactionFilter((prev) => ({
      ...prev,
      categoryId: value,
    }));
  }, []);

  const handleCreateRecurring = useCallback(
    async (payload) => {
      if (!token) return;
      await apiClient.post("/recurring", payload);
      await fetchRecurringTransactions();
      await fetchDashboardSummary();
    },
    [token, fetchRecurringTransactions, fetchDashboardSummary]
  );

  const handleDeleteRecurring = useCallback(
    async (recurringId) => {
      if (!token) return;
      await apiClient.delete(/recurring/);
      await fetchRecurringTransactions();
      await fetchDashboardSummary();
    },
    [token, fetchRecurringTransactions, fetchDashboardSummary]
  );

  const handleCreateGoal = useCallback(
    async (payload) => {
      if (!token) return;
      await apiClient.post("/goals", payload);
      await Promise.all([fetchGoals(), fetchDashboardSummary()]);
    },
    [token, fetchGoals, fetchDashboardSummary]
  );

  const handleDeleteGoal = useCallback(
    async (goalId) => {
      if (!token) return;
      await apiClient.delete(/goals/);
      await Promise.all([fetchGoals(), fetchDashboardSummary()]);
    },
    [token, fetchGoals, fetchDashboardSummary]
  );

  const handleDepositGoal = useCallback(
    async (goalId, amount) => {
      if (!token) return;
      await apiClient.post(/goals//deposit, { amount });
      await Promise.all([fetchGoals(), fetchTransactions(), fetchDashboardSummary()]);
    },
    [token, fetchGoals, fetchTransactions, fetchDashboardSummary]
  );

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950/90">
        <AuthPanel />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AppLayout onLogout={handleLogout} onOpenQuickAdd={() => setQuickAddOpen(true)}>
        <Routes>
          <Route
            path="/"
            element={<HomeDashboard summary={dashboardSummary} onRefresh={fetchDashboardSummary} />}
          />
          <Route
            path="/transactions"
            element={
              <TransactionsPage
                transactions={transactions}
                categories={categories}
                goals={goals}
                filter={transactionFilter}
                onPresetChange={handleRangePresetChange}
                onCustomRangeChange={handleCustomRangeChange}
                onSearchChange={handleSearchChange}
                onTagToggle={handleTagFilterToggle}
                onClearTags={handleClearTagFilters}
                onCategoryFilterChange={handleCategoryFilterChange}
                onTransactionCreated={handleTransactionCreated}
                onCreateCategory={handleCreateCategory}
                onToggleFavorite={handleToggleFavorite}
                onDeleteCategory={handleDeleteCategory}
              />
            }
          />
          <Route
            path="/goals"
            element={
              <GoalsPage
                goals={goals}
                onCreateGoal={handleCreateGoal}
                onDepositGoal={handleDepositGoal}
                onDeleteGoal={handleDeleteGoal}
              />
            }
          />
          <Route
            path="/recurring"
            element={
              <RecurringPage
                categories={categories}
                recurring={recurringTransactions}
                onCreateRecurring={handleCreateRecurring}
                onDeleteRecurring={handleDeleteRecurring}
              />
            }
          />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
      <QuickAddTransaction
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        categories={categories}
        goals={goals}
        onTransactionCreated={handleTransactionCreated}
      />
      {error && (
        <div className="fixed bottom-6 right-6 z-40 rounded-xl bg-rose-600/90 px-4 py-3 text-sm font-medium">
          {error}
        </div>
      )}
    </BrowserRouter>
  );
};

export default App;
