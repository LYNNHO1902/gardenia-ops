import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setBusy(true);
    const res = await register(form.email, form.password, form.full_name);
    setBusy(false);
    if (res.ok) navigate("/catalog", { replace: true });
    else setError(res.error);
  };

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 min-h-[calc(100vh-80px)]">
      <div className="flex items-center justify-center px-6 md:px-16 py-20 order-2 md:order-1">
        <form onSubmit={submit} className="w-full max-w-sm anim-fade-up" data-testid="register-form">
          <div className="overline mb-4">Nouveau compte</div>
          <h1 className="h-display text-5xl mb-10">Planter<br/><span className="italic font-light">la première graine.</span></h1>

          <label className="block mb-6">
            <span className="text-xs uppercase tracking-widest text-muted">Nom complet</span>
            <input
              type="text" required minLength={1} maxLength={120}
              className="input-line"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              data-testid="register-name-input"
            />
          </label>
          <label className="block mb-6">
            <span className="text-xs uppercase tracking-widest text-muted">Email</span>
            <input
              type="email" required autoComplete="email"
              className="input-line"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              data-testid="register-email-input"
            />
          </label>
          <label className="block mb-8">
            <span className="text-xs uppercase tracking-widest text-muted">Mot de passe (min. 8 car.)</span>
            <input
              type="password" required minLength={8} autoComplete="new-password"
              className="input-line"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              data-testid="register-password-input"
            />
          </label>

          {error && <div className="text-xs text-error mb-6" data-testid="register-error">{error}</div>}

          <button
            type="submit"
            disabled={busy}
            className="btn btn-primary w-full"
            data-testid="register-submit-btn"
          >
            {busy ? "Création…" : "Créer mon compte"}
          </button>

          <p className="text-xs text-muted mt-8">
            Déjà inscrit ?{" "}
            <Link to="/login" className="text-ink underline underline-offset-4">Connexion</Link>
          </p>
        </form>
      </div>

      <div className="hidden md:block media-frame order-1 md:order-2">
        <img
          src="https://images.pexels.com/photos/9414294/pexels-photo-9414294.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=900&w=940"
          alt="Mains préparant de la terre"
          className="w-full h-full object-cover"
        />
      </div>
    </section>
  );
}