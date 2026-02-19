import { useState } from "react";
import apiClient from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const AuthPanel = () => {
  const { setToken } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await apiClient.post(endpoint, form);
      setToken(data.token);
    } catch (err) {
      setError("Проверьте email/пароль и попробуйте снова");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card w-full max-w-md">
      <div className="mb-4 flex gap-3">
        <button
          className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold ${mode === "login" ? "bg-emerald-500 text-slate-900" : "bg-slate-800 text-slate-300"}`}
          onClick={() => setMode("login")}
          type="button"
        >
          Вход
        </button>
        <button
          className={`flex-1 rounded-xl px-4 py-2 text-sm font-semibold ${mode === "register" ? "bg-emerald-500 text-slate-900" : "bg-slate-800 text-slate-300"}`}
          onClick={() => setMode("register")}
          type="button"
        >
          Регистрация
        </button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm text-slate-400">Email</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            placeholder="you@example.ru"
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-slate-400">Пароль</label>
          <input
            type="password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            placeholder="••••••••"
            required
            minLength={6}
          />
        </div>
        {error && <p className="text-sm text-rose-400">{error}</p>}
        <button className="primary w-full" type="submit" disabled={loading}>
          {loading ? "Подождите…" : mode === "login" ? "Войти" : "Создать аккаунт"}
        </button>
      </form>
    </div>
  );
};

export default AuthPanel;
