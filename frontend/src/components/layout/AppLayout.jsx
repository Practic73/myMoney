import { NavLink, useLocation } from "react-router-dom";

const navItems = [
  { to: "/", label: "Дашборд" },
  { to: "/transactions", label: "История" },
  { to: "/goals", label: "Цели" },
  { to: "/recurring", label: "Автоплатежи" },
  { to: "/settings", label: "Настройки" },
];

const NavList = () => {
  const location = useLocation();
  return (
    <ul className="space-y-2">
      {navItems.map((item) => {
        const isActive = location.pathname === item.to;
        return (
          <li key={item.to}>
            <NavLink
              to={item.to}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                isActive
                  ? "bg-emerald-500/10 text-emerald-200 border border-emerald-400/40"
                  : "text-slate-300 hover:text-emerald-200 border border-transparent hover:border-emerald-400/30"
              }`}
            >
              {item.label}
            </NavLink>
          </li>
        );
      })}
    </ul>
  );
};

const BottomNav = () => {
  const location = useLocation();
  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 border-t border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-4xl justify-around px-2 py-3 text-xs font-semibold text-slate-400">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`rounded-full px-3 py-1 ${
                isActive ? "bg-emerald-500/20 text-emerald-200" : "hover:text-emerald-200"
              }`}
            >
              {item.label}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

const AppLayout = ({ children, onLogout, onOpenQuickAdd }) => (
  <div className="min-h-screen bg-slate-950 text-slate-100 lg:flex">
    <aside className="hidden w-64 flex-shrink-0 border-r border-slate-900 bg-slate-950/80 px-6 py-8 lg:flex lg:flex-col">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.4em] text-slate-500">myMoney</p>
        <h1 className="text-2xl font-semibold">Финансы</h1>
      </div>
      <NavList />
      <button className="mt-auto text-sm text-slate-400 underline-offset-4 hover:text-rose-300" onClick={onLogout}>
        Выйти
      </button>
    </aside>
    <div className="flex min-h-screen flex-1 flex-col">
      <header className="border-b border-slate-800 bg-slate-900/60 px-6 py-4 lg:hidden">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-slate-500">myMoney</p>
            <h1 className="text-xl font-semibold">Личный дашборд</h1>
          </div>
          <button className="secondary text-xs" onClick={onLogout}>
            Выйти
          </button>
        </div>
      </header>
      <main className="flex-1 px-4 py-6 pb-28 lg:px-10 lg:py-8 lg:pb-12">{children}</main>
    </div>
    <BottomNav />
    <button
      type="button"
      className="fixed bottom-24 right-6 z-30 rounded-full bg-emerald-500 p-4 text-2xl font-bold text-slate-950 shadow-2xl transition hover:bg-emerald-400 lg:bottom-8"
      onClick={onOpenQuickAdd}
      aria-label="Быстро добавить операцию"
    >
      +
    </button>
  </div>
);

export default AppLayout;
