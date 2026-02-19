const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 2,
});

const groupTransactionsByDate = (transactions) => {
  const groups = [];
  const map = new Map();

  transactions.forEach((transaction) => {
    const date = new Date(transaction.transactionDate);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate()
    ).padStart(2, "0")}`;

    if (!map.has(key)) {
      map.set(key, {
        key,
        label: date.toLocaleDateString("ru-RU", {
          day: "numeric",
          month: "long",
          year: "numeric",
        }),
        items: [],
      });
      groups.push(map.get(key));
    }

    map.get(key).items.push(transaction);
  });

  return groups;
};

const TransactionList = ({ transactions }) => {
  if (!transactions.length) {
    return <p className="text-sm text-slate-500">Транзакции пока не добавлены.</p>;
  }

  const groups = groupTransactionsByDate(transactions);

  return (
    <div className="space-y-5">
      {groups.map((group) => (
        <div key={group.key}>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{group.label}</p>
          <ul className="mt-2 space-y-3">
            {group.items.map((transaction) => {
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
                        {transaction.recurring && (
                          <span className="ml-2 text-sky-300" title="Автоплатёж">↻</span>
                        )}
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
        </div>
      ))}
    </div>
  );
};

export default TransactionList;
