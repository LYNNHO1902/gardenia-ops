import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (user === null) {
    // En cours de vérification de session — petit placeholder minimaliste
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="overline" data-testid="auth-checking">Vérification…</div>
      </div>
    );
  }

  if (user === false) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}