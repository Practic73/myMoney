const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 2,
});

const TransactionList = ({ transactions }) => {
  if (!transactions.length) {
    return <p className="text-sm text-slate-500">Транзакции пока не добавлены.</p>;
  }

  return (
    <ul className="space-y-3">
      {transactions.map((transaction) => {
        const isIncome = transaction.type === "INCOME";
        const sign = isIncome ? "+" : "-";
        const amount = moneyFormatter.format(Number(transaction.amount ?? 0));
        const amountClass = isIncome ? "text-emerald-300" : "text-rose-300";
        return (
          <li key={transaction.id} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-lg font-semibold ${amountClass}`}>
                  {sign} {amount}
                  {transaction.favoriteCategory && <span className="ml-2 text-amber-300">★</span>}
                </p>
                <p className="text-sm text-slate-400">{transaction.categoryName}</p>
              </div>
              <p className="text-sm text-slate-400">
                {new Date(transaction.transactionDate).toLocaleString("ru-RU")}
              </p>
            </div>
            {transaction.description && (
              <p className="mt-2 text-sm text-slate-300">{transaction.description}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default TransactionList;
