import GoalsBoard from "../components/GoalsBoard.jsx";

const GoalsPage = ({ goals, onCreateGoal, onDepositGoal, onDeleteGoal }) => (
  <GoalsBoard goals={goals} onCreateGoal={onCreateGoal} onDepositGoal={onDepositGoal} onDeleteGoal={onDeleteGoal} />
);

export default GoalsPage;
