import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, formatApiErrorDetail } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { ArrowLeft, Plus } from "lucide-react";

const labels = {
  light: { low: "Lumière faible", medium: "Lumière modérée", bright: "Lumière vive", direct: "Soleil direct" },
  watering: { low: "Arrosage rare", medium: "Arrosage modéré", high: "Arrosage fréquent" },
  difficulty: { easy: "Facile", moderate: "Intermédiaire", hard: "Exigeant" },
};

export default function PlantDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [plant, setPlant] = useState(null);
  const [status, setStatus] = useState("loading");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    api.get(`/plants/${id}`)
      .then(({ data }) => { setPlant(data); setStatus("ok"); })
      .catch(() => setStatus("error"));
  }, [id]);

  const addToGarden = async () => {
    if (!user || user === false) {
      setNotice("Connectez-vous pour ajouter cette plante.");
      return;
    }
    try {
      await api.post("/garden", { plant_id: plant.id });
      setNotice("Ajoutée à Mon Jardin.");
    } catch (e) {
      setNotice(formatApiErrorDetail(e.response?.data?.detail) || "Erreur.");
    }
  };

  if (status === "loading")
    return <div className="px-6 md:px-24 py-24 overline">Chargement…</div>;
  if (status === "error" || !plant)
    return <div className="px-6 md:px-24 py-24 overline text-error">Plante introuvable.</div>;

  return (
    <section className="px-6 md:px-12 lg:px-24 py-12">
      <Link to="/catalog" className="text-xs text-muted inline-flex items-center gap-2 mb-10 hover:text-ink" data-testid="back-to-catalog">
        <ArrowLeft size={14} strokeWidth={1.5} /> Retour au catalogue
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
        <div className="md:col-span-6 md:sticky md:top-24 self-start">
          <div className="media-frame aspect-[4/5]">
            {plant.image_url && (
              <img src={plant.image_url} alt={plant.common_name} className="w-full h-full object-cover" />
            )}
          </div>
        </div>

        <div className="md:col-span-6 anim-fade-up" data-testid="plant-detail">
          <div className="overline mb-4">{plant.family || "Famille inconnue"}</div>
          <h1 className="h-display text-6xl text-ink">{plant.common_name}</h1>
          <p className="italic text-muted mt-2 text-lg">{plant.scientific_name}</p>

          <p className="mt-10 text-lg text-ink leading-relaxed max-w-xl">
            {plant.description}
          </p>

          <dl className="mt-12 grid grid-cols-2 gap-y-6 gap-x-8 border-t border-border pt-8">
            <div>
              <dt className="overline mb-1">Lumière</dt>
              <dd className="text-base text-ink">{labels.light[plant.light]}</dd>
            </div>
            <div>
              <dt className="overline mb-1">Arrosage</dt>
              <dd className="text-base text-ink">{labels.watering[plant.watering]}</dd>
            </div>
            <div>
              <dt className="overline mb-1">Difficulté</dt>
              <dd className="text-base text-ink">{labels.difficulty[plant.difficulty]}</dd>
            </div>
            <div>
              <dt className="overline mb-1">Environnement</dt>
              <dd className="text-base text-ink">{plant.indoor ? "Intérieur" : "Extérieur"}</dd>
            </div>
          </dl>

          <div className="mt-12 flex items-center gap-4">
            <button onClick={addToGarden} className="btn btn-accent" data-testid="detail-add-btn">
              <Plus size={16} strokeWidth={1.5} /> Ajouter à Mon Jardin
            </button>
            {notice && <span className="text-xs text-muted" data-testid="detail-notice">{notice}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}