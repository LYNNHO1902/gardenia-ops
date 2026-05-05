import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/catalog";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const res = await login(form.email, form.password);
    setBusy(false);
    if (res.ok) navigate(from, { replace: true });
    else setError(res.error);
  };

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 min-h-[calc(100vh-80px)]">
      <div className="hidden md:block media-frame">
        <img
          src="https://images.pexels.com/photos/31186342/pexels-photo-31186342.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=940"
          alt="Feuille de monstera"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="flex items-center justify-center px-6 md:px-16 py-20">
        <form onSubmit={submit} className="w-full max-w-sm anim-fade-up" data-testid="login-form">
          <div className="overline mb-4">Connexion</div>
          <h1 className="h-display text-5xl mb-10">Bon retour<br/><span className="italic font-light">parmi les vivants.</span></h1>

          <label className="block mb-6">
            <span className="text-xs uppercase tracking-widest text-muted">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              className="input-line"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              data-testid="login-email-input"
            />
          </label>
          <label className="block mb-8">
            <span className="text-xs uppercase tracking-widest text-muted">Mot de passe</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              className="input-line"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              data-testid="login-password-input"
            />
          </label>

          {error && <div className="text-xs text-error mb-6" data-testid="login-error">{error}</div>}

          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary w-full"
            data-testid="login-submit-btn"
          >
            {busy ? "Connexion…" : "Se connecter"}
          </button>

          <p className="text-xs text-muted mt-8">
            Pas encore de compte ?{" "}
            <Link to="/register" className="text-ink underline underline-offset-4">
              Créer un compte
            </Link>
          </p>
        </form>
      </div>
    </section>
  );
}