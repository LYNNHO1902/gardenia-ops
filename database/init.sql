-- =============================================================================
-- Gardenia Ops — Schéma MySQL initial
-- =============================================================================
-- Exécuté automatiquement par MySQL au premier démarrage du container grâce à
-- docker-entrypoint-initdb.d. Si le volume db_data existe déjà, ce script
-- n'est PAS rejoué — faire `docker compose down -v` pour repartir à zéro.
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------------------------------------------------------------------------
-- users : comptes utilisateurs
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(255)    NOT NULL UNIQUE,
    password_hash   VARCHAR(255)    NOT NULL,
    full_name       VARCHAR(120)    NOT NULL,
    role            ENUM('user','admin') NOT NULL DEFAULT 'user',
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- plants : catalogue de plantes (lecture publique)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS plants (
    id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    common_name         VARCHAR(120)    NOT NULL,
    scientific_name     VARCHAR(160)    NOT NULL,
    family              VARCHAR(80)     NULL,
    description         TEXT            NOT NULL,
    image_url           VARCHAR(512)    NULL,
    light               ENUM('low','medium','bright','direct') NOT NULL DEFAULT 'medium',
    watering            ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
    difficulty          ENUM('easy','moderate','hard') NOT NULL DEFAULT 'easy',
    indoor              BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_plants_common (common_name),
    INDEX idx_plants_family (family)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- user_plants : relation M:N entre users et plants (Mon Jardin)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS user_plants (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     INT UNSIGNED NOT NULL,
    plant_id    INT UNSIGNED NOT NULL,
    nickname    VARCHAR(120) NULL,
    notes       TEXT         NULL,
    added_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uniq_user_plant (user_id, plant_id),
    CONSTRAINT fk_up_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    CONSTRAINT fk_up_plant FOREIGN KEY (plant_id) REFERENCES plants(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- forum_posts : structure minimale pour le forum (Phase 2 côté logique)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS forum_posts (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id     INT UNSIGNED NOT NULL,
    title       VARCHAR(200) NOT NULL,
    body        TEXT         NOT NULL,
    category    VARCHAR(60)  NOT NULL DEFAULT 'general',
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_fp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_fp_category (category),
    INDEX idx_fp_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Catalogue initial : 8 plantes pour démarrer
-- ---------------------------------------------------------------------------
INSERT INTO plants (common_name, scientific_name, family, description, image_url, light, watering, difficulty, indoor) VALUES
('Monstera Deliciosa', 'Monstera deliciosa', 'Araceae', 'Plante tropicale emblématique aux feuilles découpées, parfaite pour les intérieurs lumineux.', 'https://images.pexels.com/photos/33306642/pexels-photo-33306642.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'easy', TRUE),
('Ficus Lyrata', 'Ficus lyrata', 'Moraceae', 'Figuier lyre aux grandes feuilles en forme de violon, très décoratif.', 'https://images.pexels.com/photos/1084188/pexels-photo-1084188.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'moderate', TRUE),
('Sansevieria', 'Dracaena trifasciata', 'Asparagaceae', 'Plante-serpent ultra résistante, idéale pour les débutants.', 'https://images.pexels.com/photos/2123482/pexels-photo-2123482.jpeg?auto=compress&cs=tinysrgb&w=940', 'low', 'low', 'easy', TRUE),
('Pothos Doré', 'Epipremnum aureum', 'Araceae', 'Liane retombante au feuillage panaché, croissance rapide.', 'https://images.pexels.com/photos/6208086/pexels-photo-6208086.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'medium', 'easy', TRUE),
('Calathea Orbifolia', 'Calathea orbifolia', 'Marantaceae', 'Feuilles rondes zébrées, apprécie l''humidité.', 'https://images.pexels.com/photos/6208094/pexels-photo-6208094.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'high', 'hard', TRUE),
('Aloe Vera', 'Aloe barbadensis', 'Asphodelaceae', 'Succulente médicinale, peu d''entretien, tolère le soleil direct.', 'https://images.pexels.com/photos/4751978/pexels-photo-4751978.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'low', 'easy', TRUE),
('Philodendron Pink Princess', 'Philodendron erubescens', 'Araceae', 'Variété rare au feuillage panaché de rose.', 'https://images.pexels.com/photos/6912808/pexels-photo-6912808.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'moderate', TRUE),
('Lavande Officinale', 'Lavandula angustifolia', 'Lamiaceae', 'Plante méditerranéenne aromatique, idéale en extérieur plein soleil.', 'https://images.pexels.com/photos/207518/pexels-photo-207518.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'low', 'easy', FALSE);

SET FOREIGN_KEY_CHECKS = 1;