USE asset_manager;

-- Creates users who can be assigned assets.
CREATE TABLE IF NOT EXISTS `User` (
    userId BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(254) NOT NULL,
    department VARCHAR(100) NOT NULL,
    PRIMARY KEY (userId),
    UNIQUE KEY uq_user_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Creates suppliers before the assets that reference them.
CREATE TABLE IF NOT EXISTS `Supplier` (
    supplierId BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(150) NOT NULL,
    address VARCHAR(255) NOT NULL,
    contact VARCHAR(32) NOT NULL,
    email VARCHAR(254) NOT NULL,
    vatNumber VARCHAR(32) NOT NULL,
    PRIMARY KEY (supplierId),
    UNIQUE KEY uq_supplier_email (email),
    UNIQUE KEY uq_supplier_vat_number (vatNumber)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Creates assets with optional user and supplier associations.
CREATE TABLE IF NOT EXISTS `Asset` (
    assetId BIGINT NOT NULL AUTO_INCREMENT,
    category ENUM('Monitor', 'Mouse', 'Keyboard', 'Laptop', 'Desktop',
                  'MobilePhone', 'Headset', 'Backpack') NOT NULL,
    brand VARCHAR(100) NOT NULL,
    serialNumber VARCHAR(150) NOT NULL,
    status BOOLEAN NOT NULL DEFAULT FALSE,
    userId BIGINT NULL,
    supplierId BIGINT NULL,
    PRIMARY KEY (assetId),
    UNIQUE KEY uq_asset_serial_number (serialNumber),
    CONSTRAINT fk_asset_user FOREIGN KEY (userId) REFERENCES `User` (userId),
    CONSTRAINT fk_asset_supplier FOREIGN KEY (supplierId)
        REFERENCES `Supplier` (supplierId) ON DELETE SET NULL,
    CONSTRAINT chk_asset_assignment CHECK (
        (status = FALSE AND userId IS NULL) OR
        (status = TRUE AND userId IS NOT NULL)
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Stores one stock record per asset.
CREATE TABLE IF NOT EXISTS `Stock` (
    assetId BIGINT NOT NULL,
    quantityAvailable BIGINT NOT NULL,
    quantityTotal BIGINT NOT NULL,
    quantityInUse BIGINT NOT NULL,
    PRIMARY KEY (assetId),
    CONSTRAINT fk_stock_asset FOREIGN KEY (assetId)
        REFERENCES `Asset` (assetId) ON DELETE CASCADE,
    CONSTRAINT chk_stock_quantities CHECK (
        quantityAvailable >= 0 AND
        quantityTotal >= 0 AND
        quantityInUse >= 0 AND
        quantityTotal = quantityAvailable + quantityInUse
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
