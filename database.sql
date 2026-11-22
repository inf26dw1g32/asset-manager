-- Selects the database
USE asset_manager;

-- Creates the users table
CREATE TABLE IF NOT EXISTS `User` (
    UserID BIGINT NOT NULL AUTO_INCREMENT,
    Nome VARCHAR(150) NOT NULL,
    Email VARCHAR(254) NOT NULL,
    Departamento VARCHAR(100) NOT NULL,
    PRIMARY KEY (UserID),
    UNIQUE KEY uq_user_email (Email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Creates the assets table
CREATE TABLE IF NOT EXISTS `Asset` (
    AssetID BIGINT NOT NULL AUTO_INCREMENT,
    Categoria ENUM(
        'Monitor', 'Rato', 'Teclado', 'Portatil', 'Desktop',
        'Telemovel', 'Headset', 'EPI', 'Mochila'
    ) NOT NULL,
    Marca VARCHAR(100) NOT NULL,
    SN VARCHAR(150) NOT NULL,
    Status BOOLEAN NOT NULL DEFAULT FALSE,
    UserID BIGINT NULL,
    PRIMARY KEY (AssetID),
    UNIQUE KEY uq_asset_sn (SN),
    -- Links each assigned asset to a user
    CONSTRAINT fk_asset_user FOREIGN KEY (UserID)
        REFERENCES `User` (UserID)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Lists the tables
SHOW TABLES;
