import { useEffect, useMemo, useState } from "react";
import apiClient from "../api/client.js";

const TransactionForm = ({ categories, goals = [], onTransactionCreated }) => {
  const [form, setForm] = useState({
    amount: "",
    description: "",
    transactionDate: new Date().toISOString().slice(0, 16),
    categoryId: "",
    goalId: "",
    type: "EXPENSE",
  });
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (categories.length && !form.categoryId) {
      setForm((prev) => ({ ...prev, categoryId: String(categories[0].id) }));
    }
  }, [categories, form.categoryId]);

  const favoriteCategories = useMemo(() => categories.filter((category) => category.favorite), [categories]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.categoryId) return;
    setBusy(true);
    const payload = {
      amount: Number(form.amount),
      description: form.description,
      type: form.type,
      transactionDate: form.transactionDate.length === 16 ? `${form.transactionDate}:00` : form.transactionDate,
      categoryId: Number(form.categoryId),
    };
    if (form.goalId) {
      payload.goalId = Number(form.goalId);
    }
    if (tags.length) {
      payload.tags = tags;
    }
    await apiClient.post("/transactions", payload);
    setBusy(false);
    setForm((prev) => ({ ...prev, amount: "", description: "" }));
    setTags([]);
    setTagInput("");
    onTransactionCreated();
  };

  const handleTagAdd = () => {
    const normalized = tagInput.trim();
    if (!normalized || tags.includes(normalized)) return;
    setTags((prev) => [...prev, normalized]);
    setTagInput("");
  };

  const handleTagKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleTagAdd();
    }
  };

  const handleRemoveTag = (tag) => {
    setTags((prev) => prev.filter((item) => item !== tag));
  };

  const typeButtonClasses = (selected) =>
    `flex-1 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
      form.type === selected
        ? selected === "INCOME"
          ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
          : "border-rose-400 bg-rose-500/20 text-rose-200"
        : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
    }`;

  return (
    <div className="card space-y-4">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Транзакции</p>
        <h2 className="text-xl font-semibold">Добавьте операцию</h2>
      </div>
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <div className="md:col-span-2 flex gap-3">
          <button
            type="button"
            className={typeButtonClasses("INCOME")}
            onClick={() => setForm((prev) => ({ ...prev, type: "INCOME" }))}
          >
            Доход
          </button>
          <button
            type="button"
            className={typeButtonClasses("EXPENSE")}
            onClick={() => setForm((prev) => ({ ...prev, type: "EXPENSE" }))}
          >
            Расход
          </button>
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-400">Сумма (₽)</label>
          <input
            type="number"
            step="0.01"
            required
            value={form.amount}
            onChange={(e) => setForm((prev) => ({ ...prev, amount: e.target.value }))}
            placeholder="1000.00"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-400">Дата</label>
          <input
            type="datetime-local"
            required
            value={form.transactionDate}
            onChange={(e) => setForm((prev) => ({ ...prev, transactionDate: e.target.value }))}
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm text-slate-400">Категория</label>
          <select
            value={form.categoryId}
            onChange={(e) => setForm((prev) => ({ ...prev, categoryId: e.target.value }))}
            required
          >
            <option value="" disabled>
              Выберите категорию
            </option>
            {categories.map((category) => (
              <option value={category.id} key={category.id}>
                {category.favorite ? "★ " : ""}
                {category.name}
              </option>
            ))}
          </select>
          {favoriteCategories.length > 0 && (
            <p className="mt-1 text-xs text-amber-200">
              Избранные категории: {favoriteCategories.map((category) => `★ ${category.name}`).join(", ")}
            </p>
          )}
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-400">Цель (опционально)</label>
          <select value={form.goalId} onChange={(e) => setForm((prev) => ({ ...prev, goalId: e.target.value }))}>
            <option value="">Без цели</option>
            {goals.map((goal) => (
              <option value={goal.id} key={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm text-slate-400">Описание</label>
          <textarea
            rows="2"
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Комментарий к операции"
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-sm text-slate-400">Теги</label>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-100"
              >
                #{tag}
                <button
                  type="button"
                  className="text-emerald-300 hover:text-emerald-100"
                  onClick={() => handleRemoveTag(tag)}
                  aria-label={`Удалить тег ${tag}`}
                >
                  ×
                </button>
              </span>
            ))}
            {!tags.length && <p className="text-xs text-slate-500">Например: #дом, #спорт…</p>}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleTagKeyDown}
              placeholder="Введите тег и нажмите Enter"
            />
            <button
              type="button"
              className="secondary whitespace-nowrap px-3"
              onClick={handleTagAdd}
              disabled={!tagInput.trim()}
            >
              Добавить
            </button>
          </div>
        </div>
        <div className="md:col-span-2">
          <button className="primary w-full" type="submit" disabled={busy}>
            {busy ? "Сохраняем…" : "Добавить транзакцию"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default TransactionForm;
