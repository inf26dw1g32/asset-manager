-- Selects the database
USE asset_manager;
-- Uses UTF-8 for names and accents
SET NAMES utf8mb4;

-- Adds test users without duplicate emails
INSERT INTO `User` (Nome, Email, Departamento)
SELECT 'João Pinto', 'joao.pinto@example.com', 'IT'
WHERE NOT EXISTS (
    SELECT 1 FROM `User` WHERE Email = 'joao.pinto@example.com'
);

INSERT INTO `User` (Nome, Email, Departamento)
SELECT 'Ana Silva', 'ana.silva@example.com', 'Logística'
WHERE NOT EXISTS (
    SELECT 1 FROM `User` WHERE Email = 'ana.silva@example.com'
);

-- Lists the test users
SELECT UserID, Nome, Email, Departamento
FROM `User`
WHERE Email IN ('joao.pinto@example.com', 'ana.silva@example.com')
ORDER BY UserID;


SELECT * FROM User