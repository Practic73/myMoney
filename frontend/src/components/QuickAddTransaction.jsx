import TransactionForm from "./TransactionForm.jsx";

const QuickAddTransaction = ({
  open,
  onClose,
  categories,
  goals,
  onTransactionCreated,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 px-4 py-8 backdrop-blur">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl">
        <button
          type="button"
          className="absolute right-4 top-4 text-slate-400 transition hover:text-emerald-300"
          onClick={onClose}
          aria-label="Закрыть"
        >
          ×
        </button>
        <TransactionForm
          categories={categories}
          goals={goals}
          onTransactionCreated={() => {
            onTransactionCreated();
            onClose();
          }}
        />
      </div>
    </div>
  );
};

export default QuickAddTransaction;
