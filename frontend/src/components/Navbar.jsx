import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const linkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors ${
      isActive ? "text-accent" : "text-ink hover:text-accent"
    }`;

  return (
    <nav
      className="sticky top-0 z-50 bg-bg/80 backdrop-blur-xl border-b border-border"
      data-testid="navbar"
    >
      <div className="px-6 md:px-12 lg:px-24 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-baseline gap-1" data-testid="brand-link">
          <span className="h-serif text-2xl font-semibold tracking-tight text-ink">Gardenia</span>
          <span className="h-serif text-2xl font-light tracking-tight text-accent italic">ops.</span>
        </Link>

        <div className="hidden md:flex items-center gap-10">
          <NavLink to="/catalog" className={linkClass} data-testid="nav-catalog">Catalogue</NavLink>
          <NavLink to="/garden" className={linkClass} data-testid="nav-garden">Mon Jardin</NavLink>
          <NavLink to="/forum" className={linkClass} data-testid="nav-forum">Forum</NavLink>
          {user && user !== null && user !== false && (
            <NavLink to="/profile" className={linkClass} data-testid="nav-profile">Profil</NavLink>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user && user !== null && user !== false ? (
            <>
              <span className="hidden sm:inline text-xs text-muted" data-testid="nav-user-email">
                {user.email}
              </span>
              <button
                onClick={handleLogout}
                className="btn btn-ghost text-xs"
                data-testid="logout-btn"
              >
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost text-xs" data-testid="nav-login-btn">
                Connexion
              </Link>
              <Link to="/register" className="btn btn-primary text-xs" data-testid="nav-register-btn">
                Créer un compte
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}