-- Classement : une ligne par partie terminée.
CREATE TABLE IF NOT EXISTS scores (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  ms INT UNSIGNED NOT NULL,
  rooms INT UNSIGNED NOT NULL,
  clicks INT UNSIGNED NOT NULL,
  tokens INT UNSIGNED NOT NULL,
  doors INT UNSIGNED NOT NULL,
  seed BIGINT UNSIGNED NULL,
  score INT NOT NULL,
  created_at BIGINT UNSIGNED NOT NULL,
  INDEX scores_by_score (score DESC, ms ASC, id ASC),
  INDEX scores_by_time (ms ASC, id ASC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
