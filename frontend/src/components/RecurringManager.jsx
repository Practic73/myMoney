import { useEffect, useMemo, useState } from "react";

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 2,
});

const frequencyOptions = [
  { value: "MONTHLY", label: "Каждый месяц" },
  { value: "WEEKLY", label: "Каждую неделю" },
  { value: "DAILY", label: "Каждый день" },
];

const typeOptions = [
  { value: "EXPENSE", label: "Расход" },
  { value: "INCOME", label: "Доход" },
];

const formatDateInput = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const RecurringManager = ({
  categories,
  recurring,
  onCreateRecurring = () => {},
  onDeleteRecurring = () => {},
}) => {
  const [form, setForm] = useState({
    amount: "",
    description: "",
    type: "EXPENSE",
    frequency: "MONTHLY",
    nextExecutionDate: formatDateInput(new Date()),
    categoryId: "",
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!form.categoryId && categories.length) {
      setForm((prev) => ({ ...prev, categoryId: String(categories[0].id) }));
    }
  }, [categories, form.categoryId]);

  const frequencyLabels = useMemo(
    () => ({
      DAILY: "Ежедневно",
      WEEKLY: "Еженедельно",
      MONTHLY: "Ежемесячно",
    }),
    []
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.categoryId || !form.amount) return;
    setBusy(true);
    await onCreateRecurring({
      amount: Number(form.amount),
      description: form.description,
      type: form.type,
      frequency: form.frequency,
      nextExecutionDate: form.nextExecutionDate,
      categoryId: Number(form.categoryId),
    });
    setBusy(false);
    setForm((prev) => ({ ...prev, amount: "", description: "" }));
  };

  return (
    <div className="card space-y-5">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Автоплатежи</p>
        <h2 className="text-xl font-semibold">Фиксированные расходы</h2>
      </div>
      <form className="space-y-3" onSubmit={handleSubmit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Тип операции</label>
            <div className="flex gap-2">
              {typeOptions.map((option) => (
                <button
                  type="button"
                  key={option.value}
                  className={`flex-1 rounded-xl border px-3 py-1 text-sm font-semibold transition ${
                    form.type === option.value
                      ? option.value === "INCOME"
                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                        : "border-rose-400 bg-rose-500/20 text-rose-200"
                      : "border-slate-700 text-slate-400"
                  }`}
                  onClick={() => setForm((prev) => ({ ...prev, type: option.value }))}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Частота</label>
            <select
              value={form.frequency}
              onChange={(event) => setForm((prev) => ({ ...prev, frequency: event.target.value }))}
            >
              {frequencyOptions.map((option) => (
                <option value={option.value} key={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Сумма (₽)</label>
            <input
              type="number"
              step="0.01"
              required
              value={form.amount}
              onChange={(event) => setForm((prev) => ({ ...prev, amount: event.target.value }))}
              placeholder="5000"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Следующая дата</label>
            <input
              type="date"
              required
              value={form.nextExecutionDate}
              onChange={(event) => setForm((prev) => ({ ...prev, nextExecutionDate: event.target.value }))}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Категория</label>
          <select
            value={form.categoryId}
            onChange={(event) => setForm((prev) => ({ ...prev, categoryId: event.target.value }))}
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
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Описание</label>
          <input
            type="text"
            placeholder="Например, аренда, Netflix"
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
          />
        </div>
        <button className="primary w-full" type="submit" disabled={busy || !categories.length}>
          {busy ? "Сохраняем…" : "Добавить автоплатёж"}
        </button>
      </form>
      <ul className="space-y-3">
        {recurring.length === 0 && (
          <li className="text-sm text-slate-500">Пока нет автоплатежей — добавьте первый.</li>
        )}
        {recurring.map((item) => {
          const amount = currencyFormatter.format(Number(item.amount ?? 0));
          const amountClass = item.type === "INCOME" ? "text-emerald-300" : "text-rose-300";
          return (
            <li
              key={item.id}
              className="rounded-xl border border-slate-800/60 bg-slate-900/30 px-4 py-3 text-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className={`font-semibold ${amountClass}`}>{amount}</p>
                  <p className="text-slate-400">{item.categoryName}</p>
                  <p className="text-xs text-slate-500">
                    {frequencyLabels[item.frequency] ?? item.frequency} · следующее{" "}
                    {new Date(item.nextExecutionDate).toLocaleDateString("ru-RU", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  className="text-xs text-rose-300 underline-offset-2 hover:underline"
                  onClick={() => onDeleteRecurring(item.id)}
                >
                  Удалить
                </button>
              </div>
              {item.description && (
                <p className="mt-1 text-xs text-slate-400">{item.description}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default RecurringManager;
