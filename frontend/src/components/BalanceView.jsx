const currencyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

const BalanceCard = ({ label, value, accent }) => (
  <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-inner">
    <p className="text-sm uppercase tracking-[0.3em] text-slate-500">{label}</p>
    <p className={`mt-2 text-3xl font-semibold ${accent}`}>{currencyFormatter.format(value)}</p>
  </div>
);

const BalanceView = ({ balance }) => {
  const totalIncome = Number(balance?.totalIncome ?? 0);
  const totalExpense = Number(balance?.totalExpense ?? 0);
  const currentBalance = Number(balance?.currentBalance ?? 0);
  const balanceAccent = currentBalance < 0 ? "text-rose-300" : "text-emerald-300";

  return (
    <div className="card space-y-4" id="balance">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Обзор</p>
          <h2 className="text-2xl font-semibold">Остатки</h2>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <BalanceCard label="Всего доходов" value={totalIncome} accent="text-emerald-300" />
        <BalanceCard label="Всего расходов" value={totalExpense} accent="text-rose-300" />
        <BalanceCard label="Текущий остаток" value={currentBalance} accent={balanceAccent} />
      </div>
    </div>
  );
};

export default BalanceView;
