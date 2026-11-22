# Uses MySQL 8.4
FROM mysql:8.4

# Adds the tables and initial data
COPY 01-schema.sql /docker-entrypoint-initdb.d/01-schema.sql
COPY 02-data.sql /docker-entrypoint-initdb.d/02-data.sql