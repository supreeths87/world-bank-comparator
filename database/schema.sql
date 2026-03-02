-- World Bank Country Comparator — MySQL Schema
-- Run: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS world_bank_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE world_bank_db;

-- -------------------------------------------------------
-- Countries: one row per country
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS countries (
    country_code  CHAR(3)       NOT NULL,
    country_name  VARCHAR(100)  NOT NULL,
    region        VARCHAR(100),
    income_level  VARCHAR(50),
    capital_city  VARCHAR(100),
    longitude     DECIMAL(9,6),
    latitude      DECIMAL(9,6),
    PRIMARY KEY (country_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------
-- Indicators: metadata about each metric
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS indicators (
    indicator_code  VARCHAR(50)   NOT NULL,
    indicator_name  VARCHAR(200)  NOT NULL,
    unit            VARCHAR(50),
    PRIMARY KEY (indicator_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed known indicators
INSERT INTO indicators (indicator_code, indicator_name, unit) VALUES
    ('NY.GDP.MKTP.CD',    'GDP (current USD)',                    'USD'),
    ('SE.ADT.LITR.ZS',    'Literacy rate, adult total (% of people ages 15+)', '%'),
    ('SP.DYN.LE00.IN',    'Life expectancy at birth, total (years)',            'years'),
    ('SH.XPD.CHEX.GD.ZS', 'Current health expenditure (% of GDP)',             '%'),
    ('SP.POP.TOTL',        'Population, total',                   'persons'),
    ('SI.POV.GINI',        'GINI index (World Bank estimate)',     'index')
ON DUPLICATE KEY UPDATE indicator_name = VALUES(indicator_name);

-- -------------------------------------------------------
-- Country data: yearly values per country + indicator
-- -------------------------------------------------------
CREATE TABLE IF NOT EXISTS country_data (
    id              BIGINT        NOT NULL AUTO_INCREMENT,
    country_code    CHAR(3)       NOT NULL,
    indicator_code  VARCHAR(50)   NOT NULL,
    year            SMALLINT      NOT NULL,
    value           DOUBLE,
    PRIMARY KEY (id),
    UNIQUE KEY uq_country_ind_year (country_code, indicator_code, year),
    INDEX idx_indicator_year (indicator_code, year),
    INDEX idx_country_year   (country_code, year),
    CONSTRAINT fk_cd_country   FOREIGN KEY (country_code)   REFERENCES countries(country_code),
    CONSTRAINT fk_cd_indicator FOREIGN KEY (indicator_code) REFERENCES indicators(indicator_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- -------------------------------------------------------
-- Helper view: latest value per country per indicator
-- -------------------------------------------------------
CREATE OR REPLACE VIEW latest_country_data AS
SELECT
    cd.country_code,
    c.country_name,
    c.region,
    c.income_level,
    cd.indicator_code,
    i.indicator_name,
    i.unit,
    cd.year,
    cd.value
FROM country_data cd
JOIN countries  c ON c.country_code   = cd.country_code
JOIN indicators i ON i.indicator_code = cd.indicator_code
WHERE cd.year = (
    SELECT MAX(cd2.year)
    FROM country_data cd2
    WHERE cd2.country_code   = cd.country_code
      AND cd2.indicator_code = cd.indicator_code
      AND cd2.value IS NOT NULL
);

SELECT 'Schema created successfully.' AS status;
