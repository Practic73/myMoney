const moneyFormatter = new Intl.NumberFormat("ru-RU", { style: "currency", currency: "RUB" });

const Currency = ({ value }) => (
  <span className="font-semibold">{moneyFormatter.format(Number(value ?? 0))}</span>
);

const HomeDashboard = ({ summary, onRefresh }) => {
  if (!summary) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div key={item} className="animate-pulse rounded-2xl border border-slate-800 bg-slate-900/40 p-6 h-40" />
        ))}
      </div>
    );
  }

  const upcoming = summary.upcomingRecurring ?? [];
  const goals = summary.topGoals ?? [];
  const balance = summary.balance ?? { totalIncome: 0, totalExpense: 0, currentBalance: 0 };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Обзор</p>
          <h2 className="text-2xl font-semibold">Главная панель</h2>
        </div>
        <button className="secondary text-xs" type="button" onClick={onRefresh}>
          Обновить
        </button>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 shadow-inner">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Текущий баланс</p>
          <p className="mt-3 text-3xl font-bold text-emerald-300">
            <Currency value={balance.currentBalance} />
          </p>
          <div className="mt-4 grid grid-cols-2 text-sm text-slate-400">
            <div>
              <p>Доходы</p>
              <p className="text-emerald-200">
                <Currency value={balance.totalIncome} />
              </p>
            </div>
            <div>
              <p>Расходы</p>
              <p className="text-rose-200">
                <Currency value={balance.totalExpense} />
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Расходы недели</p>
          <p className="mt-3 text-3xl font-bold text-rose-300">
            <Currency value={summary.weeklySpending} />
          </p>
          <p className="mt-2 text-sm text-slate-400">Считаем с понедельника по воскресенье.</p>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Ближайшие автоплатежи</p>
          <ul className="mt-3 space-y-2 text-sm">
            {upcoming.length === 0 && <li className="text-slate-500">Нет предстоящих платежей.</li>}
            {upcoming.map((item) => (
              <li key={item.id} className="flex items-center justify-between rounded-xl border border-slate-800/80 px-3 py-2">
                <div>
                  <p className="font-semibold">{item.categoryName}</p>
                  <p className="text-xs text-slate-400">{item.description || "Автоплатёж"}</p>
                </div>
                <div className="text-right">
                  <p className={item.type === "INCOME" ? "text-emerald-300" : "text-rose-300"}>
                    <Currency value={item.amount} />
                  </p>
                  <p className="text-xs text-slate-500">
                    {new Date(item.nextExecutionDate).toLocaleDateString("ru-RU", { day: "numeric", month: "short" })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 lg:col-span-2">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Цели</p>
          <ul className="mt-3 space-y-3">
            {goals.length === 0 && <li className="text-sm text-slate-500">Цели ещё не созданы.</li>}
            {goals.map((goal) => (
              <li key={goal.id} className="rounded-2xl border border-slate-800/60 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{goal.title}</p>
                    <p className="text-xs text-slate-500">
                      <Currency value={goal.currentAmount} /> из <Currency value={goal.targetAmount} />
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-emerald-300">{goal.progressPercent}%</span>
                </div>
                <div className="mt-2 h-2 rounded-full bg-slate-800">
                  <div
                    className="h-2 rounded-full"
                    style={{ width: `${goal.progressPercent}%`, backgroundColor: goal.color }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Быстрые действия</p>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            <li>➕ Добавьте новую категорию для расходов.</li>
            <li>🔁 Настройте автоплатёж для подписок.</li>
            <li>🎯 Поставьте цель и наблюдайте прогресс.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default HomeDashboard;
