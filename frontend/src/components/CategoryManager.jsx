import { useState } from "react";

const CategoryManager = ({ categories, onCreateCategory, onToggleFavorite, onDeleteCategory }) => {
  const [name, setName] = useState("");
  const [favorite, setFavorite] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    await onCreateCategory({ name: name.trim(), favorite });
    setName("");
    setFavorite(false);
    setBusy(false);
  };

  return (
    <div className="card space-y-5">
      <div>
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Категории</p>
        <h2 className="text-xl font-semibold">Организуйте траты</h2>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          placeholder="Например, Продукты"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={favorite}
            onChange={(e) => setFavorite(e.target.checked)}
            className="size-4 rounded border-slate-600 bg-slate-900"
          />
          Сделать избранной (★)
        </label>
        <button className="primary w-full" type="submit" disabled={busy}>
          {busy ? "Сохраняем…" : "Добавить категорию"}
        </button>
      </form>
      <ul className="space-y-3">
        {categories.length === 0 && <li className="text-sm text-slate-500">Нет категорий, добавьте первую.</li>}
        {categories.map((category) => (
          <li
            key={category.id}
            className="flex items-center justify-between rounded-xl border border-slate-700/70 px-4 py-3"
          >
            <div>
              <p className="font-medium">
                {category.favorite && <span className="mr-2 text-amber-300">★</span>}
                {category.name}
              </p>
              <button
                type="button"
                className="text-xs text-emerald-300 underline-offset-2 hover:underline"
                onClick={() => onToggleFavorite(category.id)}
              >
                {category.favorite ? "Убрать из избранного" : "В избранное"}
              </button>
            </div>
            <button
              type="button"
              className="text-xs text-rose-300 underline-offset-2 hover:underline"
              onClick={() => onDeleteCategory(category.id)}
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CategoryManager;
