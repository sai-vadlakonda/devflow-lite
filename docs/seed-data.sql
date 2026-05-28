-- ============================================================
-- DevFlow Lite – Sample / Seed Data
-- ============================================================
-- Passwords below are BCrypt hashes of "password123"
-- You can use these to log in during development/testing.
-- ============================================================

USE devflow_db;

-- ─── Users ────────────────────────────────────────────────────────────────────
-- Password for all users: password123
INSERT INTO users (username, email, password, full_name, role, active) VALUES
('admin_alice',  'alice@devflow.io',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Alice Admin',    'ADMIN',     TRUE),
('admin_bob',    'bob@devflow.io',    '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Bob Admin',      'ADMIN',     TRUE),
('dev_charlie',  'charlie@devflow.io','$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Charlie Dev',    'DEVELOPER', TRUE),
('dev_diana',    'diana@devflow.io',  '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Diana Developer','DEVELOPER', TRUE),
('dev_evan',     'evan@devflow.io',   '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Evan Engineer',  'DEVELOPER', TRUE);

-- ─── Deployment Requests ──────────────────────────────────────────────────────
INSERT INTO deployment_requests
    (project_name, version_number, deployment_notes, target_environment, status, review_notes, created_by_user_id, reviewed_by_user_id)
VALUES
    ('Payment Service',    'v2.1.0', 'Added new payment gateway integration with Stripe.', 'PROD', 'DEPLOYED', 'Approved after successful UAT testing.', 3, 1),
    ('Auth Service',       'v1.5.2', 'Security patch: upgraded JWT library to latest version.', 'PROD', 'APPROVED', 'Approved. Deploy in next maintenance window.', 3, 1),
    ('Notification Worker','v3.0.0', 'Rewrote email notification worker using async processing.', 'UAT',  'PENDING',  NULL, 4, NULL),
    ('Reporting Dashboard','v1.2.1', 'Added CSV export feature and fixed date filter bug.', 'QA',   'REJECTED', 'Failed performance tests. Response time exceeds 3s.', 4, 2),
    ('API Gateway',        'v4.1.0', 'Rate limiting and circuit breaker implementation.', 'DEV',  'PENDING',  NULL, 5, NULL),
    ('User Service',       'v2.0.0', 'Migrated user data to new schema. Includes rollback script.', 'PROD', 'FAILED', 'Deployment failed: DB migration error on PROD.', 5, 1),
    ('Search Service',     'v1.0.0', 'New Elasticsearch integration for full-text search.', 'QA',   'APPROVED', 'Looks good, proceed to UAT.', 3, 2),
    ('File Upload Service','v1.3.0', 'Increased max file size limit to 50MB.', 'DEV',  'PENDING',  NULL, 4, NULL);

-- ─── Audit Logs ───────────────────────────────────────────────────────────────
INSERT INTO audit_logs (action, details, previous_status, new_status, performed_by_user_id, deployment_request_id) VALUES
('DEPLOYMENT_CREATED', 'Deployment request created for Payment Service v2.1.0', NULL, 'PENDING', 3, 1),
('STATUS_CHANGED',     'Status changed from PENDING to APPROVED', 'PENDING', 'APPROVED', 1, 1),
('STATUS_CHANGED',     'Status changed from APPROVED to DEPLOYED', 'APPROVED', 'DEPLOYED', 1, 1),
('DEPLOYMENT_CREATED', 'Deployment request created for Auth Service v1.5.2', NULL, 'PENDING', 3, 2),
('STATUS_CHANGED',     'Status changed from PENDING to APPROVED', 'PENDING', 'APPROVED', 1, 2),
('DEPLOYMENT_CREATED', 'Deployment request created for Notification Worker v3.0.0', NULL, 'PENDING', 4, 3),
('DEPLOYMENT_CREATED', 'Deployment request created for Reporting Dashboard v1.2.1', NULL, 'PENDING', 4, 4),
('STATUS_CHANGED',     'Status changed from PENDING to REJECTED', 'PENDING', 'REJECTED', 2, 4),
('DEPLOYMENT_CREATED', 'Deployment request created for API Gateway v4.1.0', NULL, 'PENDING', 5, 5),
('DEPLOYMENT_CREATED', 'Deployment request created for User Service v2.0.0', NULL, 'PENDING', 5, 6),
('STATUS_CHANGED',     'Status changed from PENDING to APPROVED', 'PENDING', 'APPROVED', 1, 6),
('STATUS_CHANGED',     'Status changed from APPROVED to DEPLOYED', 'APPROVED', 'DEPLOYED', 1, 6),
('STATUS_CHANGED',     'Status changed from DEPLOYED to FAILED', 'DEPLOYED', 'FAILED', 1, 6);

-- ─── Notifications ────────────────────────────────────────────────────────────
INSERT INTO notifications (message, is_read, type, user_id, deployment_request_id) VALUES
('✅ Your deployment ''Payment Service v2.1.0'' to PROD has been APPROVED.', TRUE,  'DEPLOYMENT_APPROVED', 3, 1),
('🚀 ''Payment Service v2.1.0'' has been successfully DEPLOYED to PROD.',    TRUE,  'DEPLOYMENT_DEPLOYED', 3, 1),
('✅ Your deployment ''Auth Service v1.5.2'' to PROD has been APPROVED.',    FALSE, 'DEPLOYMENT_APPROVED', 3, 2),
('❌ Your deployment ''Reporting Dashboard v1.2.1'' to QA has been REJECTED.', FALSE, 'DEPLOYMENT_REJECTED', 4, 4),
('✅ Your deployment ''Search Service v1.0.0'' to QA has been APPROVED.',    FALSE, 'DEPLOYMENT_APPROVED', 3, 7),
('⚠️ Deployment of ''User Service v2.0.0'' to PROD has FAILED.',             FALSE, 'DEPLOYMENT_FAILED',   5, 6);
