import { useMemo } from "react";
import TransactionList from "./TransactionList.jsx";

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

const presetOptions = [
  { key: "DAY", label: "День" },
  { key: "MONTH", label: "Месяц" },
  { key: "YEAR", label: "Год" },
  { key: "ALL", label: "Все" },
];

const TransactionsBoard = ({
  transactions,
  categories = [],
  filter,
  onPresetChange = () => {},
  onCustomRangeChange = () => {},
  onSearchChange = () => {},
  onTagToggle = () => {},
  onClearTags = () => {},
  onCategoryFilterChange = () => {},
}) => {
  const totals = transactions.reduce(
    (acc, transaction) => {
      const amount = Number(transaction.amount ?? 0);
      if (transaction.type === "INCOME") {
        acc.income += amount;
      } else {
        acc.expense += amount;
      }
      return acc;
    },
    { income: 0, expense: 0 }
  );

  const handleDateInput = (field) => (event) => {
    onCustomRangeChange({
      startDate: field === "startDate" ? event.target.value || null : filter?.startDate ?? null,
      endDate: field === "endDate" ? event.target.value || null : filter?.endDate ?? null,
    });
  };

  const availableTags = useMemo(() => {
    const tags = new Set(filter?.tags ?? []);
    transactions.forEach((transaction) => {
      (transaction.tags ?? []).forEach((tag) => {
        if (tag) {
          tags.add(tag);
        }
      });
    });
    return Array.from(tags);
  }, [transactions, filter?.tags]);

  const categoryValue = filter?.categoryId ?? "";

  return (
    <div className="card space-y-5" id="dashboard">
      <div className="flex flex-wrap gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Последние операции</p>
          <h2 className="text-2xl font-semibold">Дашборд</h2>
        </div>
        <div className="ml-auto grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-400">Доходы</p>
            <p className="text-lg font-semibold text-emerald-300">
              {moneyFormatter.format(totals.income)}
            </p>
          </div>
          <div>
            <p className="text-slate-400">Расходы</p>
            <p className="text-lg font-semibold text-rose-300">
              {moneyFormatter.format(totals.expense)}
            </p>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-sm">
        <div className="flex flex-wrap gap-2">
          {presetOptions.map((option) => {
            const isActive = filter?.preset === option.key;
            const baseClasses = "rounded-full border px-3 py-1 transition text-xs font-semibold";
            const activeClasses = isActive
              ? "border-emerald-400 bg-emerald-500/10 text-emerald-200"
              : "border-slate-700 text-slate-400 hover:border-emerald-400 hover:text-emerald-200";
            return (
              <button
                key={option.key}
                type="button"
                className={`${baseClasses} ${activeClasses}`}
                onClick={() => onPresetChange(option.key)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <label className="flex items-center gap-2">
            <span>с</span>
            <input
              type="date"
              value={filter?.startDate ?? ""}
              onChange={handleDateInput("startDate")}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>по</span>
            <input
              type="date"
              value={filter?.endDate ?? ""}
              onChange={handleDateInput("endDate")}
              className="rounded-xl border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200"
            />
          </label>
          <label className="flex items-center gap-2">
            <span>категория</span>
            <div className="w-40">
              <select
                value={categoryValue}
                onChange={(event) => onCategoryFilterChange(event.target.value)}
                className="w-full text-slate-200"
              >
                <option value="">Все</option>
                {categories.map((category) => (
                  <option value={category.id} key={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </label>
        </div>
      </div>
      <div className="space-y-3 rounded-2xl border border-slate-800/60 bg-slate-900/30 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="mb-1 block text-xs uppercase tracking-[0.2em] text-slate-500">
              Поиск по описанию
            </label>
            <input
              type="search"
              value={filter?.searchQuery ?? ""}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Например, «аренда» или «магазин»"
            />
          </div>
          <p className="text-xs text-slate-500 md:w-56">
            Нажмите на тег ниже — только операции с выбранными тегами останутся в списке.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {availableTags.length ? (
            availableTags.map((tag) => {
              const active = filter?.tags?.includes(tag);
              const activeClasses = active
                ? "border-sky-400 bg-sky-500/10 text-sky-100"
                : "border-slate-700 text-slate-400 hover:border-slate-500";
              return (
                <button
                  key={tag}
                  type="button"
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${activeClasses}`}
                  onClick={() => onTagToggle(tag)}
                >
                  #{tag}
                </button>
              );
            })
          ) : (
            <p className="text-xs text-slate-500">Добавьте операции с тегами, чтобы фильтровать историю.</p>
          )}
          {filter?.tags?.length ? (
            <button
              type="button"
              className="rounded-full border border-rose-400/60 px-3 py-1 text-xs font-semibold text-rose-200"
              onClick={onClearTags}
            >
              Сбросить теги
            </button>
          ) : null}
        </div>
      </div>
      <TransactionList transactions={transactions} />
    </div>
  );
};

export default TransactionsBoard;
