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

-- ---------------------------------------------------------------------------
-- Catalogue étendu : +22 plantes (total 30)
-- ---------------------------------------------------------------------------
INSERT INTO plants (common_name, scientific_name, family, description, image_url, light, watering, difficulty, indoor) VALUES
('ZZ Plant', 'Zamioculcas zamiifolia', 'Araceae', 'Plante quasi indestructible aux tiges luisantes, tolère l''oubli et le manque de lumière.', 'https://images.pexels.com/photos/4751970/pexels-photo-4751970.jpeg?auto=compress&cs=tinysrgb&w=940', 'low', 'low', 'easy', TRUE),
('Spathiphyllum', 'Spathiphyllum wallisii', 'Araceae', 'Fleur de lune élégante aux spathes blanches, purifie l''air intérieur.', 'https://images.pexels.com/photos/6297034/pexels-photo-6297034.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'medium', 'easy', TRUE),
('Ficus Elastica', 'Ficus elastica', 'Moraceae', 'Caoutchouc aux larges feuilles brillantes, vert profond ou bordeaux.', 'https://images.pexels.com/photos/1407305/pexels-photo-1407305.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'easy', TRUE),
('Yucca', 'Yucca elephantipes', 'Asparagaceae', 'Plante en tronc aux feuilles en rosette, très résistante à la sécheresse.', 'https://images.pexels.com/photos/3645505/pexels-photo-3645505.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'low', 'easy', TRUE),
('Bégonia Maculata', 'Begonia maculata', 'Begoniaceae', 'Bégonia bambou aux feuilles ailées tachetées de blanc, dessous rouge.', 'https://images.pexels.com/photos/4503269/pexels-photo-4503269.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'moderate', TRUE),
('Alocasia Polly', 'Alocasia amazonica', 'Araceae', 'Oreilles d''éléphant aux feuilles sombres aux nervures argentées.', 'https://images.pexels.com/photos/6663366/pexels-photo-6663366.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'high', 'hard', TRUE),
('Anthurium', 'Anthurium andraeanum', 'Araceae', 'Floraison spectaculaire en spathe cireuse rouge ou rose toute l''année.', 'https://images.pexels.com/photos/4503271/pexels-photo-4503271.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'moderate', TRUE),
('Chlorophytum', 'Chlorophytum comosum', 'Asparagaceae', 'Plante araignée aux longues feuilles arquées rayées de blanc, produit des stolons.', 'https://images.pexels.com/photos/4503737/pexels-photo-4503737.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'medium', 'easy', TRUE),
('Dracaena Marginata', 'Dracaena marginata', 'Asparagaceae', 'Dragonnier aux longues feuilles fines bordées de rouge, port architectural.', 'https://images.pexels.com/photos/3076899/pexels-photo-3076899.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'low', 'easy', TRUE),
('Echeveria', 'Echeveria elegans', 'Crassulaceae', 'Petite succulente en rosette charnue gris-bleu, très facile.', 'https://images.pexels.com/photos/1407822/pexels-photo-1407822.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'low', 'easy', TRUE),
('Cactus Mammillaria', 'Mammillaria hahniana', 'Cactaceae', 'Cactus globuleux couvert de duvet blanc, fleurit en couronne rose.', 'https://images.pexels.com/photos/931177/pexels-photo-931177.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'low', 'easy', TRUE),
('Orchidée Phalaenopsis', 'Phalaenopsis amabilis', 'Orchidaceae', 'Orchidée papillon la plus cultivée, floraison longue durée sur hampes courbes.', 'https://images.pexels.com/photos/1407829/pexels-photo-1407829.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'moderate', TRUE),
('Fougère de Boston', 'Nephrolepis exaltata', 'Nephrolepidaceae', 'Fougère retombante aux frondes plumeuses, adore l''humidité ambiante.', 'https://images.pexels.com/photos/4503751/pexels-photo-4503751.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'high', 'moderate', TRUE),
('Maranta Leuconeura', 'Maranta leuconeura', 'Marantaceae', 'Plante priante qui replie ses feuilles la nuit, nervures rouges éclatantes.', 'https://images.pexels.com/photos/6044258/pexels-photo-6044258.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'high', 'moderate', TRUE),
('Hoya Carnosa', 'Hoya carnosa', 'Apocynaceae', 'Plante de cire aux fleurs étoilées parfumées, feuilles charnues luisantes.', 'https://images.pexels.com/photos/6597437/pexels-photo-6597437.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'low', 'easy', TRUE),
('Schefflera', 'Schefflera arboricola', 'Araliaceae', 'Plante parapluie aux feuilles digitées vert vif, croissance vigoureuse.', 'https://images.pexels.com/photos/7081619/pexels-photo-7081619.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'easy', TRUE),
('Pilea Peperomioides', 'Pilea peperomioides', 'Urticaceae', 'Plante à monnaie chinoise aux feuilles rondes en assiette, se propage facilement.', 'https://images.pexels.com/photos/4503270/pexels-photo-4503270.jpeg?auto=compress&cs=tinysrgb&w=940', 'bright', 'medium', 'easy', TRUE),
('Crassula Ovata', 'Crassula ovata', 'Crassulaceae', 'Arbre de jade, succulente arbustive porte-bonheur aux feuilles charnues.', 'https://images.pexels.com/photos/2123503/pexels-photo-2123503.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'low', 'easy', TRUE),
('Romarin', 'Salvia rosmarinus', 'Lamiaceae', 'Aromatique méditerranéenne persistante, indispensable en cuisine et au jardin sec.', 'https://images.pexels.com/photos/4750271/pexels-photo-4750271.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'low', 'easy', FALSE),
('Basilic', 'Ocimum basilicum', 'Lamiaceae', 'Herbe annuelle reine de la cuisine italienne, à cultiver au soleil et bien arrosé.', 'https://images.pexels.com/photos/4750278/pexels-photo-4750278.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'high', 'easy', FALSE),
('Hortensia', 'Hydrangea macrophylla', 'Hydrangeaceae', 'Arbuste à floraison spectaculaire en grosses boules, couleur dépendant du pH du sol.', 'https://images.pexels.com/photos/931158/pexels-photo-931158.jpeg?auto=compress&cs=tinysrgb&w=940', 'medium', 'high', 'moderate', FALSE),
('Rosier Buisson', 'Rosa hybrida', 'Rosaceae', 'Reine des jardins, floraison remontante du printemps à l''automne.', 'https://images.pexels.com/photos/56866/garden-rose-red-pink-56866.jpeg?auto=compress&cs=tinysrgb&w=940', 'direct', 'medium', 'moderate', FALSE);

SET FOREIGN_KEY_CHECKS = 1;