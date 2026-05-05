import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api/axios";
import { Trash2 } from "lucide-react";

export default function MyGarden() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/garden");
      setItems(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const remove = async (id) => {
    await api.delete(`/garden/${id}`);
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  return (
    <section className="px-6 md:px-12 lg:px-24 py-16">
      <div className="mb-12 flex items-end justify-between">
        <div>
          <div className="overline mb-4">Mon Jardin</div>
          <h1 className="h-display text-5xl sm:text-6xl">
            {items.length} plante{items.length !== 1 ? "s" : ""} sous votre soin.
          </h1>
        </div>
        <Link to="/catalog" className="btn btn-secondary text-xs hidden md:inline-flex" data-testid="garden-add-link">
          Ajouter depuis le catalogue
        </Link>
      </div>

      {loading ? (
        <div className="overline" data-testid="garden-loading">Chargement…</div>
      ) : items.length === 0 ? (
        <div className="border border-border p-12 max-w-xl">
          <p className="text-muted leading-relaxed">
            Votre jardin est vide. Commencez par parcourir le catalogue et adopter
            votre première plante.
          </p>
          <Link to="/catalog" className="btn btn-primary mt-6 text-xs" data-testid="garden-empty-cta">
            Explorer le catalogue
          </Link>
        </div>
      ) : (
        <div className="border-t border-border" data-testid="garden-list">
          {items.map((it) => (
            <article
              key={it.id}
              className="grid grid-cols-[90px_1fr_auto] gap-6 items-center py-6 border-b border-border"
              data-testid={`garden-item-${it.id}`}
            >
              <div className="media-frame w-[90px] h-[120px]">
                {it.plant.image_url && (
                  <img src={it.plant.image_url} alt={it.plant.common_name} className="w-full h-full object-cover" />
                )}
              </div>
              <div>
                <Link to={`/plants/${it.plant.id}`}>
                  <h3 className="h-serif text-2xl text-ink hover:text-accent">
                    {it.nickname || it.plant.common_name}
                  </h3>
                </Link>
                <p className="text-xs text-muted italic">{it.plant.scientific_name}</p>
                <p className="text-xs text-muted mt-2">
                  Ajoutée le {new Date(it.added_at).toLocaleDateString("fr-FR")}
                </p>
              </div>
              <button
                onClick={() => remove(it.id)}
                className="btn btn-ghost text-xs"
                data-testid={`garden-remove-${it.id}`}
              >
                <Trash2 size={14} strokeWidth={1.5} /> Retirer
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}