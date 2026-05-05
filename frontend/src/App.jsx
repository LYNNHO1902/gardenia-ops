import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Catalog from "./pages/Catalog";
import PlantDetail from "./pages/PlantDetail";
import MyGarden from "./pages/MyGarden";
import Profile from "./pages/Profile";
import Forum from "./pages/Forum";

export default function App() {
  return (
    <div className="grainy min-h-screen relative">
      <Navbar />
      <main className="relative z-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/catalog" element={<Catalog />} />
          <Route path="/plants/:id" element={<PlantDetail />} />
          <Route path="/forum" element={<Forum />} />
          <Route
            path="/garden"
            element={
              <ProtectedRoute>
                <MyGarden />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <div className="px-6 md:px-24 py-32 text-center">
                <div className="overline mb-4">Erreur 404</div>
                <h1 className="h-display text-5xl">Cette page n'existe pas.</h1>
              </div>
            }
          />
        </Routes>
      </main>
      <footer className="mt-24 border-t border-border py-10 px-6 md:px-24 text-xs text-muted">
        <div className="flex flex-col md:flex-row justify-between gap-4">
          <span>© 2026 Gardenia Ops — Cultivé avec intention.</span>
          <span>Fait avec FastAPI, React, MySQL, Docker.</span>
        </div>
      </footer>
    </div>
  );
}