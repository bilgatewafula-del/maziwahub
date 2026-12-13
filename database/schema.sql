-- MaziwaHub database (Task 2b + tables needed by Tasks 3, 4, 5)
-- Run with:  npm run setup-db     (it creates the database and runs this file)
-- Safe to run again: it drops the old tables first.

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS certificates;
DROP TABLE IF EXISTS payouts;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS deliveries;
DROP TABLE IF EXISTS centres;
DROP TABLE IF EXISTS farmers;
SET FOREIGN_KEY_CHECKS = 1;

-- 1) FARMERS: one row per farmer. Phone is stored ONCE and must be unique.
CREATE TABLE farmers (
  farmer_id INT PRIMARY KEY AUTO_INCREMENT,
  farmer_no VARCHAR(10)  NOT NULL UNIQUE,      -- e.g. F012
  name      VARCHAR(100) NOT NULL,
  phone     VARCHAR(15)  NOT NULL UNIQUE       -- one farmer, one phone number
);

-- 2) CENTRES: one row per collection centre. The rate per litre belongs to the centre.
CREATE TABLE centres (
  centre_id      INT PRIMARY KEY AUTO_INCREMENT,
  name           VARCHAR(100) NOT NULL UNIQUE,
  rate_per_litre DECIMAL(6,2) NOT NULL
);

-- 3) DELIVERIES: one row per delivery. Links a farmer to a centre.
CREATE TABLE deliveries (
  delivery_id   INT PRIMARY KEY AUTO_INCREMENT,
  delivery_date DATE NOT NULL,
  farmer_id     INT NOT NULL,
  centre_id     INT NOT NULL,
  litres        DECIMAL(8,2) NOT NULL,
  CONSTRAINT chk_litres_positive CHECK (litres > 0),   -- stops 0 and negative litres
  CONSTRAINT fk_delivery_farmer FOREIGN KEY (farmer_id) REFERENCES farmers(farmer_id),
  CONSTRAINT fk_delivery_centre FOREIGN KEY (centre_id) REFERENCES centres(centre_id)
);

-- 4) USERS (Task 4): people who log in. Passwords are saved as hashes only.
CREATE TABLE users (
  user_id       INT PRIMARY KEY AUTO_INCREMENT,
  phone         VARCHAR(15)  NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('farmer','clerk','manager') NOT NULL,
  farmer_id     INT NULL,                      -- only filled for farmers
  CONSTRAINT fk_user_farmer FOREIGN KEY (farmer_id) REFERENCES farmers(farmer_id)
);

-- 5) PAYOUTS (Task 4c): remembers which months the manager has approved
CREATE TABLE payouts (
  payout_id   INT PRIMARY KEY AUTO_INCREMENT,
  month       CHAR(7) NOT NULL UNIQUE,         -- like 2026-10
  approved_by INT NOT NULL,
  approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_payout_user FOREIGN KEY (approved_by) REFERENCES users(user_id)
);

-- 6) CERTIFICATES (Task 5b): monthly milk quality certificates uploaded by centres
CREATE TABLE certificates (
  certificate_id INT PRIMARY KEY AUTO_INCREMENT,
  centre_id      INT NOT NULL,
  month          CHAR(7) NOT NULL,
  original_name  VARCHAR(255) NOT NULL,        -- what the user called it (NOT trusted, only shown)
  stored_name    VARCHAR(100) NOT NULL,        -- the new safe name we gave it
  mime_type      VARCHAR(50)  NOT NULL,
  size_bytes     INT NOT NULL,
  uploaded_by    INT NOT NULL,
  uploaded_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cert_centre FOREIGN KEY (centre_id)   REFERENCES centres(centre_id),
  CONSTRAINT fk_cert_user   FOREIGN KEY (uploaded_by) REFERENCES users(user_id)
);

-- ===== Insert the five rows from the CAT =====
-- farmer_id uses the number part of the farmer number (F012 -> 12) so it is easy to remember.
-- F012 had TWO phone numbers in the old table. We keep 0700000111 (it appears in 2 of 3 rows).
-- In real life the clerk must confirm the correct number with the farmer.
INSERT INTO farmers (farmer_id, farmer_no, name, phone) VALUES
  (12, 'F012', 'Wafula Simiyu', '0700000111'),
  (47, 'F047', 'Naliaka Wekesa', '0700000222'),
  (88, 'F088', 'Makokha Juma',  '0700000333');

INSERT INTO centres (centre_id, name, rate_per_litre) VALUES
  (1, 'Kimilili', 52),
  (2, 'Chwele',   50);

INSERT INTO deliveries (delivery_id, delivery_date, farmer_id, centre_id, litres) VALUES
  (1, '2026-10-01', 12, 1, 25),   -- D001
  (2, '2026-10-01', 47, 1, 18),   -- D002
  (3, '2026-10-01', 12, 2, 10),   -- D003
  (4, '2026-10-02', 12, 1, 22),   -- D004
  (5, '2026-10-02', 88, 2, 30);   -- D005
