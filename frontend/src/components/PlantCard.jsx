import { Link } from "react-router-dom";
import { Plus, Droplets, Sun } from "lucide-react";

const lightLabel = { low: "Faible", medium: "Modérée", bright: "Vive", direct: "Directe" };
const waterLabel = { low: "Faible", medium: "Modérée", high: "Élevée" };
const diffLabel = { easy: "Facile", moderate: "Intermédiaire", hard: "Exigeant" };

export default function PlantCard({ plant, onAdd, adding }) {
  return (
    <article className="group flex flex-col gap-4" data-testid={`plant-card-${plant.id}`}>
      <Link to={`/plants/${plant.id}`} className="media-frame block aspect-[3/4]">
        {plant.image_url ? (
          <img
            src={plant.image_url}
            alt={plant.common_name}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-secondary" />
        )}
      </Link>

      <div className="flex flex-col gap-1">
        <span className="overline">{plant.family || "Famille inconnue"}</span>
        <Link to={`/plants/${plant.id}`}>
          <h3 className="h-serif text-2xl text-ink hover:text-accent transition-colors">
            {plant.common_name}
          </h3>
        </Link>
        <p className="text-xs italic text-muted">{plant.scientific_name}</p>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted">
        <span className="inline-flex items-center gap-1.5">
          <Sun size={14} strokeWidth={1.5} /> {lightLabel[plant.light]}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Droplets size={14} strokeWidth={1.5} /> {waterLabel[plant.watering]}
        </span>
        <span className="ml-auto text-ink">{diffLabel[plant.difficulty]}</span>
      </div>

      {onAdd && (
        <button
          onClick={() => onAdd(plant)}
          disabled={adding}
          className="btn btn-secondary text-xs w-full opacity-0 group-hover:opacity-100 transition-opacity"
          data-testid={`add-to-garden-${plant.id}`}
        >
          <Plus size={14} strokeWidth={1.5} /> Ajouter à Mon Jardin
        </button>
      )}
    </article>
  );
}