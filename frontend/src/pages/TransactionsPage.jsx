import TransactionsBoard from "../components/Dashboard.jsx";
import TransactionForm from "../components/TransactionForm.jsx";
import CategoryManager from "../components/CategoryManager.jsx";

const TransactionsPage = ({
  transactions,
  categories,
  goals,
  filter,
  onPresetChange,
  onCustomRangeChange,
  onSearchChange,
  onTagToggle,
  onClearTags,
  onCategoryFilterChange,
  onTransactionCreated,
  onCreateCategory,
  onToggleFavorite,
  onDeleteCategory,
}) => (
  <div className="grid gap-6 lg:grid-cols-3">
    <div className="lg:col-span-2 space-y-6">
      <TransactionsBoard
        transactions={transactions}
        categories={categories}
        filter={filter}
        onPresetChange={onPresetChange}
        onCustomRangeChange={onCustomRangeChange}
        onSearchChange={onSearchChange}
        onTagToggle={onTagToggle}
        onClearTags={onClearTags}
        onCategoryFilterChange={onCategoryFilterChange}
      />
      <TransactionForm categories={categories} goals={goals} onTransactionCreated={onTransactionCreated} />
    </div>
    <div className="space-y-6">
      <CategoryManager
        categories={categories}
        onCreateCategory={onCreateCategory}
        onToggleFavorite={onToggleFavorite}
        onDeleteCategory={onDeleteCategory}
      />
    </div>
  </div>
);

export default TransactionsPage;
