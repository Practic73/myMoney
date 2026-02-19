import TransactionList from "./TransactionList.jsx";

const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
});

const Dashboard = ({ transactions }) => {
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
      <TransactionList transactions={transactions} />
    </div>
  );
};

export default Dashboard;
