import RecurringManager from "../components/RecurringManager.jsx";

const RecurringPage = ({ categories, recurring, onCreateRecurring, onDeleteRecurring }) => (
  <RecurringManager
    categories={categories}
    recurring={recurring}
    onCreateRecurring={onCreateRecurring}
    onDeleteRecurring={onDeleteRecurring}
  />
);

export default RecurringPage;
