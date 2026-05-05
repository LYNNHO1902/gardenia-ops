import { useEffect, useState } from "react";
import { api, formatApiErrorDetail } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Forum() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState({ title: "", body: "", category: "general" });
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/forum/posts")
      .then(({ data }) => setPosts(data))
      .finally(() => setLoading(false));
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/forum/posts", draft);
      setPosts((prev) => [data, ...prev]);
      setDraft({ title: "", body: "", category: "general" });
    } catch (e) {
      setError(formatApiErrorDetail(e.response?.data?.detail) || "Erreur.");
    }
  };

  const canPost = user && user !== null && user !== false;

  return (
    <section className="px-6 md:px-12 lg:px-24 py-16">
      <div className="mb-12">
        <div className="overline mb-4">Forum</div>
        <h1 className="h-display text-5xl sm:text-6xl max-w-2xl">
          Conversations<br/><span className="italic font-light">de jardiniers.</span>
        </h1>
        <p className="text-muted mt-4 text-sm max-w-xl">
          Structure initiale. Les réponses, votes et modération arrivent en Phase 2.
        </p>
      </div>

      {canPost && (
        <form onSubmit={submit} className="border border-border p-8 mb-16 max-w-2xl" data-testid="forum-form">
          <div className="overline mb-6">Nouveau sujet</div>
          <label className="block mb-4">
            <span className="text-xs uppercase tracking-widest text-muted">Titre</span>
            <input
              type="text" required minLength={3} maxLength={200}
              className="input-line"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              data-testid="forum-title-input"
            />
          </label>
          <label className="block mb-4">
            <span className="text-xs uppercase tracking-widest text-muted">Catégorie</span>
            <input
              type="text" maxLength={60}
              className="input-line"
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
              data-testid="forum-category-input"
            />
          </label>
          <label className="block mb-6">
            <span className="text-xs uppercase tracking-widest text-muted">Message</span>
            <textarea
              required rows={4}
              className="input-line resize-none"
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              data-testid="forum-body-input"
            />
          </label>
          {error && <div className="text-xs text-error mb-4">{error}</div>}
          <button className="btn btn-primary text-xs" data-testid="forum-submit-btn">Publier</button>
        </form>
      )}

      {loading ? (
        <div className="overline">Chargement…</div>
      ) : posts.length === 0 ? (
        <div className="text-muted italic" data-testid="forum-empty">
          Aucun sujet pour l'instant. {canPost ? "Soyez le premier." : "Connectez-vous pour participer."}
        </div>
      ) : (
        <div className="border-t border-border max-w-3xl" data-testid="forum-list">
          {posts.map((p) => (
            <article
              key={p.id}
              className="py-6 border-b border-border"
              data-testid={`forum-post-${p.id}`}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="overline">{p.category}</span>
                <span className="text-xs text-muted">
                  {new Date(p.created_at).toLocaleDateString("fr-FR")}
                </span>
              </div>
              <h3 className="h-serif text-2xl text-ink">{p.title}</h3>
              <p className="text-sm text-muted mt-2 leading-relaxed line-clamp-3">{p.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}