-- Run against an existing InsureEase database before restarting the app.
-- Older schemas may have a shorter roles.name column than the new role names.
-- Keep this database name in sync with the default DB_URL in application.properties.
USE insureease_db;

ALTER TABLE roles
    MODIFY COLUMN name VARCHAR(50) NOT NULL;
