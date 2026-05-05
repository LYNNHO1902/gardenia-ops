import { useState } from "react";
import { api, formatApiErrorDetail } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, refresh } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(""); setNotice("");
    try {
      await api.patch("/users/me", { full_name: fullName });
      await refresh();
      setNotice("Profil mis à jour.");
    } catch (e) {
      setError(formatApiErrorDetail(e.response?.data?.detail) || "Erreur.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="px-6 md:px-12 lg:px-24 py-16 max-w-2xl">
      <div className="overline mb-4">Profil</div>
      <h1 className="h-display text-5xl mb-12">Vos coordonnées.</h1>

      <dl className="grid grid-cols-2 gap-y-6 gap-x-8 border-t border-border pt-8 mb-12">
        <div>
          <dt className="overline mb-1">Email</dt>
          <dd className="text-base text-ink" data-testid="profile-email">{user.email}</dd>
        </div>
        <div>
          <dt className="overline mb-1">Rôle</dt>
          <dd className="text-base text-ink">{user.role}</dd>
        </div>
        <div>
          <dt className="overline mb-1">Membre depuis</dt>
          <dd className="text-base text-ink">
            {new Date(user.created_at).toLocaleDateString("fr-FR")}
          </dd>
        </div>
      </dl>

      <form onSubmit={submit} data-testid="profile-form">
        <label className="block mb-8">
          <span className="text-xs uppercase tracking-widest text-muted">Nom complet</span>
          <input
            type="text" required maxLength={120}
            className="input-line"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            data-testid="profile-name-input"
          />
        </label>

        {error && <div className="text-xs text-error mb-4" data-testid="profile-error">{error}</div>}
        {notice && <div className="text-xs text-success mb-4" data-testid="profile-notice">{notice}</div>}

        <button type="submit" disabled={busy} className="btn btn-primary" data-testid="profile-save-btn">
          {busy ? "Sauvegarde…" : "Sauvegarder"}
        </button>
      </form>
    </section>
  );
}