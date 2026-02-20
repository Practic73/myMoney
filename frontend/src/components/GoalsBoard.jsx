import { useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";

const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 0,
});

const colorOptions = ["#0EA5E9", "#F97316", "#A855F7", "#10B981", "#F43F5E", "#EAB308"];

const GoalsBoard = ({
  goals = [],
  onCreateGoal = () => {},
  onDepositGoal = () => {},
  onDeleteGoal = () => {},
}) => {
  const [form, setForm] = useState({
    title: "",
    targetAmount: "",
    initialAmount: "",
    color: colorOptions[0],
  });
  const [busy, setBusy] = useState(false);
  const [depositValues, setDepositValues] = useState({});
  const celebratingGoals = useRef(new Set());

  useEffect(() => {
    goals.forEach((goal) => {
      if (goal.completed && !celebratingGoals.current.has(goal.id)) {
        celebratingGoals.current.add(goal.id);
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.2 },
          colors: [goal.color || "#10B981", "#34d399", "#facc15"],
        });
      } else if (!goal.completed) {
        celebratingGoals.current.delete(goal.id);
      }
    });
  }, [goals]);

  const sortedGoals = useMemo(
    () => [...goals].sort((a, b) => Number(a.completed) - Number(b.completed)),
    [goals]
  );

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.targetAmount) return;
    setBusy(true);
    await onCreateGoal({
      title: form.title.trim(),
      targetAmount: Number(form.targetAmount),
      initialAmount: form.initialAmount ? Number(form.initialAmount) : 0,
      color: form.color,
    });
    setForm((prev) => ({ ...prev, title: "", targetAmount: "", initialAmount: "" }));
    setBusy(false);
  };

  const handleDeposit = async (goalId) => {
    const value = Number(depositValues[goalId]);
    if (!value || value <= 0) return;
    await onDepositGoal(goalId, value);
    setDepositValues((prev) => ({ ...prev, [goalId]: "" }));
  };

  return (
    <div className="card space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Цели</p>
          <h2 className="text-2xl font-semibold">Накопите на важное</h2>
        </div>
        <p className="text-sm text-slate-400">
          Планируйте накопления и тут же переводите деньги в копилки.
        </p>
      </div>
      <form className="grid gap-4 md:grid-cols-3" onSubmit={handleSubmit}>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs text-slate-400">Название цели</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="Например, подушка безопасности"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Сумма, ₽</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={form.targetAmount}
            onChange={(e) => setForm((prev) => ({ ...prev, targetAmount: e.target.value }))}
            placeholder="50000"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-slate-400">Уже накоплено (опционально)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={form.initialAmount}
            onChange={(e) => setForm((prev) => ({ ...prev, initialAmount: e.target.value }))}
            placeholder="5000"
          />
          <p className="mt-1 text-xs text-slate-500">Мы учтём эту сумму в прогрессе.</p>
        </div>
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs text-slate-400">Цвет</label>
          <div className="flex flex-wrap gap-2">
            {colorOptions.map((color) => {
              const active = form.color === color;
              return (
                <button
                  key={color}
                  type="button"
                  className={`h-9 w-9 rounded-full border-2 transition ${
                    active ? "border-white" : "border-transparent"
                  }`}
                  style={{ backgroundColor: color }}
                  onClick={() => setForm((prev) => ({ ...prev, color }))}
                  aria-label={`Выбрать цвет ${color}`}
                />
              );
            })}
          </div>
        </div>
        <div className="flex items-end">
          <button className="primary w-full" type="submit" disabled={busy}>
            {busy ? "Создаём…" : "Добавить цель"}
          </button>
        </div>
      </form>
      <div className="grid gap-4 md:grid-cols-2">
        {sortedGoals.length === 0 && (
          <p className="text-sm text-slate-500">
            Пока нет целей. Добавьте первую, чтобы отслеживать прогресс накоплений.
          </p>
        )}
        {sortedGoals.map((goal) => (
          <article
            key={goal.id}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/50 p-5 shadow-inner"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Цель</p>
                <h3 className="text-xl font-semibold">{goal.title}</h3>
              </div>
              <button
                type="button"
                className="text-xs text-rose-300 underline-offset-2 hover:underline"
                onClick={() => onDeleteGoal(goal.id)}
              >
                Удалить
              </button>
            </div>
            <p className="mt-2 text-sm text-slate-400">
              {currencyFormatter.format(goal.currentAmount ?? 0)} из{" "}
              {currencyFormatter.format(goal.targetAmount ?? 0)}
            </p>
            <div className="mt-3">
              <div className="h-2 w-full rounded-full bg-slate-800">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${goal.progressPercent}%`,
                    backgroundColor: goal.color,
                  }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-sm text-slate-400">
                <span>{goal.progressPercent}%</span>
                {goal.completed && <span className="text-emerald-300">Готово!</span>}
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <input
                type="number"
                min="0.01"
                step="0.01"
                value={depositValues[goal.id] ?? ""}
                onChange={(e) =>
                  setDepositValues((prev) => ({ ...prev, [goal.id]: e.target.value }))
                }
                placeholder="Сумма"
              />
              <button
                type="button"
                className="primary whitespace-nowrap px-4"
                onClick={() => handleDeposit(goal.id)}
                disabled={!depositValues[goal.id]}
              >
                Пополнить
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default GoalsBoard;
