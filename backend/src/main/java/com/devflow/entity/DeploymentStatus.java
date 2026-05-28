package com.devflow.entity;

/**
 * Deployment workflow statuses.
 *
 * State machine:
 *  PENDING   → APPROVED or REJECTED (by admin)
 *  APPROVED  → DEPLOYED (by admin after actual deployment)
 *  DEPLOYED  → FAILED (if post-deploy health checks fail)
 */
public enum DeploymentStatus {
    PENDING,
    APPROVED,
    REJECTED,
    DEPLOYED,
    FAILED
}
