package com.devflow.repository;

import com.devflow.entity.DeploymentRequest;
import com.devflow.entity.DeploymentStatus;
import com.devflow.entity.Environment;
import com.devflow.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Data access layer for DeploymentRequest entity.
 *
 * Provides:
 * - Standard CRUD via JpaRepository
 * - Custom queries for dashboard analytics
 * - Filtering by user, status, environment
 */
@Repository
public interface DeploymentRequestRepository extends JpaRepository<DeploymentRequest, Long> {

    /** All deployments submitted by a specific developer */
    List<DeploymentRequest> findByCreatedByOrderByCreatedAtDesc(User user);

    /** All deployments with a specific status (used in admin panel) */
    List<DeploymentRequest> findByStatusOrderByCreatedAtDesc(DeploymentStatus status);

    /** All deployments for a specific environment */
    List<DeploymentRequest> findByTargetEnvironmentOrderByCreatedAtDesc(Environment environment);

    /** All deployments for a developer filtered by status */
    List<DeploymentRequest> findByCreatedByAndStatusOrderByCreatedAtDesc(User user, DeploymentStatus status);

    // ─── Dashboard Analytics Queries ────────────────────────────────────────────

    long countByStatus(DeploymentStatus status);

    /** Count deployments by a specific developer and status */
    long countByCreatedByAndStatus(User user, DeploymentStatus status);

    long countByCreatedBy(User user);
}
