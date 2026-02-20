const moneyFormatter = new Intl.NumberFormat("ru-RU", {
  style: "currency",
  currency: "RUB",
  maximumFractionDigits: 2,
});

const tagAccentClasses = [
  "border-sky-500/40 bg-sky-500/10 text-sky-100",
  "border-violet-500/40 bg-violet-500/10 text-violet-100",
  "border-emerald-500/40 bg-emerald-500/10 text-emerald-100",
  "border-amber-500/40 bg-amber-500/10 text-amber-100",
  "border-rose-500/40 bg-rose-500/10 text-rose-100",
  "border-fuchsia-500/40 bg-fuchsia-500/10 text-fuchsia-100",
];

const getTagAccent = (tag) => {
  if (!tag) return tagAccentClasses[0];
  let hash = 0;
  for (let i = 0; i < tag.length; i += 1) {
    hash = (hash << 5) - hash + tag.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % tagAccentClasses.length;
  return tagAccentClasses[index];
};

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
              const tags = Array.isArray(transaction.tags)
                ? transaction.tags
                : Array.from(transaction.tags ?? []);
              const goalColor = transaction.goalColor || "#22d3ee";
              return (
                <li key={transaction.id} className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className={`text-lg font-semibold ${amountClass}`}>
                        {sign} {amount}
                        {transaction.favoriteCategory && <span className="ml-2 text-amber-300">★</span>}
                        {transaction.recurring && (
                          <span className="ml-2 text-sky-300" title="Автоплатёж" aria-label="Автоплатёж">
                            ↻
                          </span>
                        )}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
                        <span>{transaction.categoryName}</span>
                        {transaction.goalTitle && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5 text-xs text-slate-200"
                            style={{ borderColor: `${goalColor}55` }}
                          >
                            <span
                              className="inline-block h-2 w-2 rounded-full"
                              style={{ backgroundColor: goalColor }}
                            />
                            {transaction.goalTitle}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-sm text-slate-400">
                      {new Date(transaction.transactionDate).toLocaleString("ru-RU")}
                    </p>
                  </div>
                  {transaction.description && (
                    <p className="mt-2 text-sm text-slate-300">{transaction.description}</p>
                  )}
                  {tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-full border px-2 py-0.5 text-xs font-medium ${getTagAccent(tag)}`}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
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
