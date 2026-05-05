import { useEffect, useMemo, useState } from "react";
import { api, formatApiErrorDetail } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import PlantCard from "../components/PlantCard";
import { Search } from "lucide-react";

const DIFFICULTIES = [
  { value: "", label: "Toutes" },
  { value: "easy", label: "Facile" },
  { value: "moderate", label: "Intermédiaire" },
  { value: "hard", label: "Exigeant" },
];

const INDOOR_OPTIONS = [
  { value: "", label: "Toutes" },
  { value: "true", label: "Intérieur" },
  { value: "false", label: "Extérieur" },
];

export default function Catalog() {
  const { user } = useAuth();
  const [plants, setPlants] = useState([]);
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [indoor, setIndoor] = useState("");
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let cancel = false;
    setLoading(true);
    const params = {};
    if (search) params.search = search;
    if (difficulty) params.difficulty = difficulty;
    if (indoor) params.indoor = indoor;
    api.get("/plants", { params })
      .then(({ data }) => { if (!cancel) setPlants(data); })
      .finally(() => { if (!cancel) setLoading(false); });
    return () => { cancel = true; };
  }, [search, difficulty, indoor]);

  const addToGarden = async (plant) => {
    if (!user || user === false) {
      setNotice("Connectez-vous pour ajouter cette plante à votre jardin.");
      return;
    }
    setAddingId(plant.id);
    setNotice("");
    try {
      await api.post("/garden", { plant_id: plant.id });
      setNotice(`${plant.common_name} a rejoint votre jardin.`);
    } catch (e) {
      setNotice(formatApiErrorDetail(e.response?.data?.detail) || "Erreur.");
    } finally {
      setAddingId(null);
    }
  };

  const count = useMemo(() => plants.length, [plants]);

  return (
    <section className="px-6 md:px-12 lg:px-24 py-16">
      <div className="mb-12 anim-fade-up">
        <div className="overline mb-4">Catalogue</div>
        <h1 className="h-display text-5xl sm:text-6xl max-w-2xl">
          {count} plante{count > 1 ? "s" : ""} répertoriée{count > 1 ? "s" : ""}.
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Sidebar filtres */}
        <aside className="md:col-span-3 flex flex-col gap-8">
          <label className="block">
            <span className="overline mb-3 block">Recherche</span>
            <div className="flex items-center border-b border-border">
              <Search size={16} strokeWidth={1.5} className="text-muted" />
              <input
                type="text"
                placeholder="Nom commun, scientifique…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-line pl-2"
                data-testid="catalog-search-input"
              />
            </div>
          </label>

          <div>
            <span className="overline mb-3 block">Difficulté</span>
            <div className="flex flex-col gap-1">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setDifficulty(d.value)}
                  className={`text-left text-sm py-1 transition-colors ${
                    difficulty === d.value ? "text-accent" : "text-ink hover:text-accent"
                  }`}
                  data-testid={`filter-difficulty-${d.value || "all"}`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="overline mb-3 block">Environnement</span>
            <div className="flex flex-col gap-1">
              {INDOOR_OPTIONS.map((d) => (
                <button
                  key={d.value}
                  onClick={() => setIndoor(d.value)}
                  className={`text-left text-sm py-1 transition-colors ${
                    indoor === d.value ? "text-accent" : "text-ink hover:text-accent"
                  }`}
                  data-testid={`filter-indoor-${d.value || "all"}`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {notice && (
            <div
              className="text-xs border border-border p-4 text-ink"
              data-testid="catalog-notice"
            >
              {notice}
            </div>
          )}
        </aside>

        {/* Grille de plantes */}
        <div className="md:col-span-9">
          {loading ? (
            <div className="overline" data-testid="catalog-loading">Chargement…</div>
          ) : plants.length === 0 ? (
            <div className="text-muted italic" data-testid="catalog-empty">
              Aucune plante ne correspond à ces critères.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {plants.map((p) => (
                <PlantCard
                  key={p.id}
                  plant={p}
                  onAdd={addToGarden}
                  adding={addingId === p.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}