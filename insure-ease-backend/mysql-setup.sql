-- InsureEase MySQL setup
-- Create the application database; configure DB_USERNAME and DB_PASSWORD
-- for a MySQL user with access to this database.
-- For an existing database, run mysql-fix-role-name-column.sql before
-- restarting the application if role seeding fails with "Data truncated".
CREATE DATABASE IF NOT EXISTS insureease_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

-- Hibernate creates/updates application tables on startup.
-- For production, replace spring.jpa.hibernate.ddl-auto=update with a
-- versioned migration process before deploying schema changes.
