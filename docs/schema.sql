-- ============================================================
-- DevFlow Lite – MySQL Database Schema
-- ============================================================
-- Run this script to create the database and tables.
-- Note: With spring.jpa.hibernate.ddl-auto=update, Hibernate
--       will also create tables automatically on first run.
--       Use this script for manual inspection or documentation.
-- ============================================================

CREATE DATABASE IF NOT EXISTS devflow_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE devflow_db;

-- ─── users ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    username    VARCHAR(80)  NOT NULL UNIQUE,
    email       VARCHAR(120) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,            -- BCrypt hash
    full_name   VARCHAR(50)  NOT NULL,
    role        ENUM('ADMIN', 'DEVELOPER') NOT NULL,
    active      BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at  DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    INDEX idx_users_username (username),
    INDEX idx_users_email (email)
);

-- ─── deployment_requests ──────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS deployment_requests (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    project_name          VARCHAR(100) NOT NULL,
    version_number        VARCHAR(30)  NOT NULL,
    deployment_notes      TEXT,
    target_environment    ENUM('DEV', 'QA', 'UAT', 'PROD') NOT NULL,
    status                ENUM('PENDING','APPROVED','REJECTED','DEPLOYED','FAILED') NOT NULL DEFAULT 'PENDING',
    review_notes          VARCHAR(500),
    created_by_user_id    BIGINT NOT NULL,
    reviewed_by_user_id   BIGINT,
    created_at            DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    updated_at            DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    FOREIGN KEY (created_by_user_id)  REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by_user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_deployment_status (status),
    INDEX idx_deployment_created_by (created_by_user_id)
);

-- ─── audit_logs ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
    id                      BIGINT AUTO_INCREMENT PRIMARY KEY,
    action                  VARCHAR(100) NOT NULL,
    details                 VARCHAR(500),
    previous_status         ENUM('PENDING','APPROVED','REJECTED','DEPLOYED','FAILED'),
    new_status              ENUM('PENDING','APPROVED','REJECTED','DEPLOYED','FAILED'),
    performed_by_user_id    BIGINT NOT NULL,
    deployment_request_id   BIGINT NOT NULL,
    created_at              DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    FOREIGN KEY (performed_by_user_id)   REFERENCES users(id)               ON DELETE CASCADE,
    FOREIGN KEY (deployment_request_id)  REFERENCES deployment_requests(id) ON DELETE CASCADE,
    INDEX idx_audit_deployment (deployment_request_id),
    INDEX idx_audit_created_at (created_at)
);

-- ─── notifications ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    message               VARCHAR(200) NOT NULL,
    is_read               BOOLEAN NOT NULL DEFAULT FALSE,
    type                  ENUM('DEPLOYMENT_APPROVED','DEPLOYMENT_REJECTED','DEPLOYMENT_FAILED','DEPLOYMENT_DEPLOYED','GENERAL') NOT NULL,
    user_id               BIGINT NOT NULL,
    deployment_request_id BIGINT,
    created_at            DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
    FOREIGN KEY (user_id)               REFERENCES users(id)               ON DELETE CASCADE,
    FOREIGN KEY (deployment_request_id) REFERENCES deployment_requests(id) ON DELETE SET NULL,
    INDEX idx_notification_user_read (user_id, is_read)
);
