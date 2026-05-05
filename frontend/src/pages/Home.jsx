import { Link } from "react-router-dom";
import { ArrowRight, Leaf, Sprout, Users } from "lucide-react";

export default function Home() {
  return (
    <>
      {/* -------- HERO asymétrique -------- */}
      <section className="px-6 md:px-12 lg:px-24 pt-16 md:pt-24 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-end">
          <div className="md:col-span-7 anim-fade-up">
            <div className="overline mb-6" data-testid="hero-overline">Édition 2026 — N°01</div>
            <h1 className="h-display text-5xl sm:text-6xl lg:text-7xl text-ink">
              Jardiner,<br/>
              <span className="italic font-light">méthodiquement.</span>
            </h1>
            <p className="mt-8 text-lg text-muted max-w-xl leading-relaxed">
              Gardenia Ops consigne chaque plante de votre collection. Catalogue documenté,
              rappels d'arrosage, forum d'initiés. Aucun gadget. De la terre, des feuilles et
              du silence.
            </p>
            <div className="mt-10 flex items-center gap-4">
              <Link to="/catalog" className="btn btn-primary" data-testid="hero-cta-catalog">
                Découvrir le catalogue <ArrowRight size={16} strokeWidth={1.5} />
              </Link>
              <Link to="/register" className="btn btn-ghost text-xs" data-testid="hero-cta-register">
                Créer un compte →
              </Link>
            </div>
          </div>

          <div className="md:col-span-5 anim-fade-up anim-delay-2">
            <div className="media-frame aspect-[3/4]">
              <img
                src="https://images.pexels.com/photos/33306642/pexels-photo-33306642.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
                alt="Monstera deliciosa"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* -------- Bento de fonctionnalités -------- */}
      <section className="px-6 md:px-12 lg:px-24 py-24 border-t border-border">
        <div className="mb-16 anim-fade-up">
          <div className="overline mb-4">Capacités</div>
          <h2 className="h-display text-4xl sm:text-5xl max-w-2xl">
            Un atelier numérique pour gestes anciens.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-7 md:row-span-2 border border-border bg-surface p-10 min-h-[360px]">
            <Leaf size={28} strokeWidth={1.2} />
            <h3 className="h-serif text-3xl mt-8">Catalogue documenté</h3>
            <p className="text-muted mt-4 max-w-md leading-relaxed">
              Chaque plante fichée avec nom scientifique, besoins en lumière et arrosage,
              niveau de difficulté. Recherche immédiate, filtres précis.
            </p>
          </div>

          <div className="md:col-span-5 border border-border bg-surface p-10">
            <Sprout size={28} strokeWidth={1.2} />
            <h3 className="h-serif text-3xl mt-8">Mon Jardin</h3>
            <p className="text-muted mt-4 leading-relaxed">
              Collectionnez, annotez, surnommez. Votre jardin privé, synchronisé en base.
            </p>
          </div>

          <div className="md:col-span-5 border border-border bg-surface p-10">
            <Users size={28} strokeWidth={1.2} />
            <h3 className="h-serif text-3xl mt-8">Forum</h3>
            <p className="text-muted mt-4 leading-relaxed">
              Un espace de discussion pour jardiniers et curieux. Structure prête pour
              la Phase 2.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}